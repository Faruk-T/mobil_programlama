import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import type {
  AnswerPayload,
  BroadcastGameState,
  CompactPlayerSnapshot,
  ConnectionStatus,
  HostPersistedState,
  JoinPayload,
  LeaderboardEntry,
  NoteItem,
  NotePayload,
  OptionId,
  PlayerAnswer,
  PlayerLocalProfile,
  PlayerRecord,
  PlayerRoomProgress,
  RecentResponderChip,
} from './types/game';
import {
  calculateQuestionScore,
  createInitialNotesList,
  formatStreakMultiplier,
  QUESTIONS,
  RECOVERED_KIRTASIYE_NOTE,
} from './data/questions';
import {
  discoverBrokerWithRetainedRoom,
  makeAnswerDedupKey,
  MqttRoomTransport,
} from './network/mqttTransport';
import {
  CLASSROOM_BOTS,
  ClassroomBotSimulator,
} from './network/botSimulator';
import {
  clearHostState,
  generateUuid,
  getOrCreateActiveHostRoomCode,
  loadHostState,
  loadOrCreatePlayerProfile,
  loadPlayerRoomProgress,
  pickAvatarColor,
  saveHostState,
  savePlayerProfile,
  savePlayerRoomProgress,
  setActiveHostRoomCode,
} from './utils/storage';
import {
  buildHostRootUrl,
  buildPlayerJoinUrl,
  generateRoomCode,
  parseUrlParams,
} from './utils/url';
import { HostTopBar } from './components/host/HostTopBar';
import { HostLobby } from './components/host/HostLobby';
import { HostArena } from './components/host/HostArena';
import { HostBossFinale } from './components/host/HostBossFinale';
import { HostPodium } from './components/host/HostPodium';
import { MobileJoin } from './components/player/MobileJoin';
import { MobileCodeTask } from './components/player/MobileCodeTask';
import { MobileAddNoteForm } from './components/player/MobileAddNoteForm';
import { MobileFinalScore } from './components/player/MobileFinalScore';

function createFreshHostState(
  roomCode: string,
  brokerIndex: number = 0,
): HostPersistedState {
  return {
    roomCode: roomCode.toUpperCase(),
    brokerIndex,
    phase: 'lobby',
    questionIndex: 0,
    remainingSec: QUESTIONS[0].durationSec,
    timerPaused: false,
    questionStartedAt: Date.now(),
    players: {},
    answers: {},
    notes: createInitialNotesList(),
    notifyCount: 0,
    botsAdded: false,
    updatedAt: Date.now(),
  };
}

function computeSortedLeaderboard(
  playersMap: Record<string, PlayerRecord>,
): LeaderboardEntry[] {
  const list = Object.values(playersMap);
  list.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    if (b.maxStreak !== a.maxStreak) return b.maxStreak - a.maxStreak;
    return a.joinedAt - b.joinedAt;
  });

  return list.map((p, idx) => ({
    playerId: p.playerId,
    nickname: p.nickname,
    avatarColor: p.avatarColor,
    score: p.score,
    streak: p.streak,
    maxStreak: p.maxStreak,
    correctCount: p.correctCount,
    answeredCount: p.answeredCount,
    rank: idx + 1,
    avgResponseMs:
      p.answeredCount > 0 && p.totalResponseMs
        ? Math.round(p.totalResponseMs / p.answeredCount)
        : undefined,
    sentNoteCount: p.sentNoteCount,
  }));
}

function buildBroadcastPayload(host: HostPersistedState): BroadcastGameState {
  const leaderboard = computeSortedLeaderboard(host.players);
  const playerSnapshots: Record<string, CompactPlayerSnapshot> = {};

  leaderboard.forEach((entry) => {
    const raw = host.players[entry.playerId];
    playerSnapshots[entry.playerId] = {
      s: entry.score,
      st: entry.streak,
      ms: entry.maxStreak,
      c: entry.correctCount,
      a: entry.answeredCount,
      r: entry.rank,
      n: raw?.sentNoteCount ?? 0,
    };
  });

  const currentAnswers = Object.values(host.answers).filter(
    (ans) => ans.questionIndex === host.questionIndex,
  );
  currentAnswers.sort((a, b) => b.answeredAt - a.answeredAt);

  const recentResponders: RecentResponderChip[] = currentAnswers
    .slice(0, 5)
    .map((ans) => ({
      playerId: ans.playerId,
      nickname: ans.nickname,
      avatarColor:
        host.players[ans.playerId]?.avatarColor ?? pickAvatarColor(ans.nickname),
    }));

  let optionCounts: Record<OptionId, number> | undefined;
  if (host.phase !== 'question') {
    optionCounts = { A: 0, B: 0, C: 0, D: 0 };
    for (const ans of currentAnswers) {
      optionCounts[ans.optionId] = (optionCounts[ans.optionId] ?? 0) + 1;
    }
  }

  return {
    roomCode: host.roomCode,
    brokerIndex: host.brokerIndex,
    phase: host.phase,
    questionIndex: host.questionIndex,
    remainingSec: host.remainingSec,
    timerPaused: host.timerPaused,
    questionStartedAt: host.questionStartedAt,
    totalPlayers: Object.keys(host.players).length,
    answeredCount: currentAnswers.length,
    recentResponders,
    optionCounts,
    topLeaderboard: leaderboard.slice(0, 5),
    playerSnapshots,
    notesCount: host.notes.length,
    notifyCount: host.notifyCount,
    updatedAt: Date.now(),
  };
}

function ensureKirtasiyeRescued(notes: NoteItem[]): {
  nextNotes: NoteItem[];
  added: boolean;
} {
  const exists = notes.some((n) => n.id === RECOVERED_KIRTASIYE_NOTE.id);
  if (exists) {
    return { nextNotes: notes, added: false };
  }
  return {
    nextNotes: [{ ...RECOVERED_KIRTASIYE_NOTE, createdAt: Date.now() }, ...notes],
    added: true,
  };
}

export default function App() {
  const [route, setRoute] = useState(() => parseUrlParams());

  if (route.mode === 'player') {
    return (
      <MobilePlayerController
        roomCode={route.roomCode}
        initialBrokerIndex={route.brokerIndex}
        onSetRoomCode={(nextRoom) => {
          const upper = nextRoom.toUpperCase();
          const nextUrl = buildPlayerJoinUrl(upper, route.brokerIndex);
          window.history.replaceState(null, '', nextUrl);
          setRoute((prev) => ({
            ...prev,
            mode: 'player',
            roomCode: upper,
          }));
        }}
        onOpenHostMode={() => {
          const hostUrl = buildHostRootUrl(true);
          window.history.replaceState(null, '', hostUrl);
          setRoute({
            mode: 'host',
            roomCode: null,
            brokerIndex: route.brokerIndex,
            forcedHost: true,
          });
        }}
      />
    );
  }

  return (
    <HostProjectorController
      initialBrokerIndex={route.brokerIndex}
      onSwitchToMobileJoin={(targetRoom, brokerIdx) => {
        const nextUrl = buildPlayerJoinUrl(targetRoom, brokerIdx);
        window.history.replaceState(null, '', nextUrl);
        setRoute({
          mode: 'player',
          roomCode: targetRoom.toUpperCase(),
          brokerIndex: brokerIdx,
          forcedHost: false,
        });
      }}
    />
  );
}

interface HostProjectorControllerProps {
  initialBrokerIndex: number | null;
  onSwitchToMobileJoin: (roomCode: string, brokerIndex: number) => void;
}

function HostProjectorController({
  initialBrokerIndex,
  onSwitchToMobileJoin,
}: HostProjectorControllerProps) {
  const [hostState, setHostState] = useState<HostPersistedState>(() => {
    const activeCode = getOrCreateActiveHostRoomCode();
    const saved = loadHostState(activeCode);
    if (saved) return saved;
    return createFreshHostState(activeCode, initialBrokerIndex ?? 0);
  });

  const [connStatus, setConnStatus] = useState<ConnectionStatus>('connecting');
  const [latencyMs, setLatencyMs] = useState<number>(18);

  const transportRef = useRef<MqttRoomTransport | null>(null);
  const botSimRef = useRef<ClassroomBotSimulator | null>(null);
  const hostStateRef = useRef<HostPersistedState>(hostState);
  hostStateRef.current = hostState;

  const applyJoin = useCallback((payload: JoinPayload) => {
    if (!payload?.playerId || !payload?.nickname) return;
    const cleanName = payload.nickname.trim().slice(0, 24);
    if (!cleanName) return;

    setHostState((prev) => {
      const existing = prev.players[payload.playerId];
      const now = Date.now();
      const record: PlayerRecord = existing
        ? {
            ...existing,
            nickname: cleanName,
            avatarColor: pickAvatarColor(cleanName),
            lastSeenAt: now,
          }
        : {
            playerId: payload.playerId,
            nickname: cleanName,
            avatarColor: pickAvatarColor(cleanName),
            score: 0,
            streak: 0,
            maxStreak: 0,
            correctCount: 0,
            answeredCount: 0,
            joinedAt: payload.ts || now,
            lastSeenAt: now,
            isBot: payload.isBot,
            sentNoteCount: 0,
          };

      const next: HostPersistedState = {
        ...prev,
        players: {
          ...prev.players,
          [payload.playerId]: record,
        },
        updatedAt: now,
      };
      saveHostState(next);
      transportRef.current?.publishStateThrottled(buildBroadcastPayload(next));
      return next;
    });
  }, []);

  const applyAnswer = useCallback((payload: AnswerPayload) => {
    if (!payload?.playerId || typeof payload.questionIndex !== 'number') return;

    setHostState((prev) => {
      if (
        prev.phase !== 'question' ||
        payload.questionIndex !== prev.questionIndex
      ) {
        return prev;
      }

      const dedupKey = makeAnswerDedupKey(
        payload.playerId,
        payload.questionIndex,
      );
      if (prev.answers[dedupKey]) {
        return prev;
      }

      const task = QUESTIONS[prev.questionIndex];
      if (!task) return prev;

      const now = Date.now();
      const existingPlayer = prev.players[payload.playerId] ?? {
        playerId: payload.playerId,
        nickname: payload.nickname?.trim() || 'Geliştirici',
        avatarColor: pickAvatarColor(
          payload.nickname?.trim() || payload.playerId,
        ),
        score: 0,
        streak: 0,
        maxStreak: 0,
        correctCount: 0,
        answeredCount: 0,
        joinedAt: now,
        lastSeenAt: now,
        sentNoteCount: 0,
      };

      const isCorrect = payload.optionId === task.correctOptionId;
      const elapsedMs = Math.max(
        250,
        Math.min(
          task.durationSec * 1000,
          payload.elapsedMs || now - prev.questionStartedAt,
        ),
      );

      const points = calculateQuestionScore(
        isCorrect,
        elapsedMs,
        existingPlayer.streak,
      );
      const nextStreak = isCorrect ? existingPlayer.streak + 1 : 0;
      const nextMaxStreak = Math.max(existingPlayer.maxStreak, nextStreak);

      const updatedPlayer: PlayerRecord = {
        ...existingPlayer,
        score: existingPlayer.score + points,
        streak: nextStreak,
        maxStreak: nextMaxStreak,
        correctCount: existingPlayer.correctCount + (isCorrect ? 1 : 0),
        answeredCount: existingPlayer.answeredCount + 1,
        totalResponseMs: (existingPlayer.totalResponseMs ?? 0) + elapsedMs,
        lastSeenAt: now,
      };

      const answerRecord: PlayerAnswer = {
        playerId: payload.playerId,
        nickname: updatedPlayer.nickname,
        questionIndex: payload.questionIndex,
        optionId: payload.optionId,
        elapsedMs,
        isCorrect,
        pointsAwarded: points,
        streakAfter: nextStreak,
        answeredAt: now,
      };

      const nextAnswers = {
        ...prev.answers,
        [dedupKey]: answerRecord,
      };
      const nextPlayers = {
        ...prev.players,
        [payload.playerId]: updatedPlayer,
      };

      const totalPlayersCount = Object.keys(nextPlayers).length;
      const currentQuestionAnswersCount = Object.values(nextAnswers).filter(
        (a) => a.questionIndex === prev.questionIndex,
      ).length;

      const allAnswered =
        totalPlayersCount >= 2 &&
        currentQuestionAnswersCount >= totalPlayersCount;

      const next: HostPersistedState = {
        ...prev,
        phase: allAnswered ? 'reveal' : prev.phase,
        players: nextPlayers,
        answers: nextAnswers,
        updatedAt: now,
      };

      saveHostState(next);
      if (allAnswered) {
        transportRef.current?.publishStateImmediate(buildBroadcastPayload(next));
      } else {
        transportRef.current?.publishStateThrottled(buildBroadcastPayload(next));
      }
      return next;
    });
  }, []);

  const applyNote = useCallback((payload: NotePayload) => {
    if (!payload?.playerId || !payload?.baslik || !payload?.icerik) return;
    const cleanTitle = payload.baslik.trim().slice(0, 36);
    const cleanBody = payload.icerik.trim().slice(0, 80);
    if (!cleanTitle || !cleanBody) return;

    setHostState((prev) => {
      const player = prev.players[payload.playerId];
      if (player && player.sentNoteCount >= 4) {
        return prev;
      }

      const now = Date.now();
      const newNote: NoteItem = {
        id: `note-${generateUuid()}`,
        baslik: cleanTitle,
        icerik: cleanBody,
        author: payload.nickname?.trim() || player?.nickname || 'Öğrenci',
        createdAt: now,
      };

      const { nextNotes: withKirtasiye } = ensureKirtasiyeRescued(prev.notes);
      const nextNotes = [
        withKirtasiye[0],
        newNote,
        ...withKirtasiye.slice(1),
      ].slice(0, 60);

      const nextPlayers = player
        ? {
            ...prev.players,
            [payload.playerId]: {
              ...player,
              sentNoteCount: player.sentNoteCount + 1,
              lastSeenAt: now,
            },
          }
        : prev.players;

      const next: HostPersistedState = {
        ...prev,
        players: nextPlayers,
        notes: nextNotes,
        notifyCount: prev.notifyCount + 1,
        updatedAt: now,
      };

      saveHostState(next);
      transportRef.current?.publishStateThrottled(buildBroadcastPayload(next));
      return next;
    });
  }, []);

  // Initialize Classroom Bot Simulator (and re-arm if host reloaded with botsAdded = true)
  useEffect(() => {
    const sim = new ClassroomBotSimulator({
      onBotJoin: applyJoin,
      onBotAnswer: applyAnswer,
      onBotNote: applyNote,
      isTimerPaused: () => hostStateRef.current.timerPaused,
    });
    botSimRef.current = sim;

    if (hostStateRef.current.botsAdded) {
      sim.spawnClassroomBots(() => {
        const current = hostStateRef.current;
        if (current.phase === 'question') {
          sim.scheduleAnswersForQuestion(current.questionIndex);
        } else if (current.phase === 'boss') {
          sim.triggerBossFinaleNotes();
        }
      });
    }

    return () => {
      sim.destroy();
      botSimRef.current = null;
    };
  }, [applyJoin, applyAnswer, applyNote]);

  // Trigger bot responses automatically whenever question or boss finale starts
  useEffect(() => {
    if (!hostState.botsAdded || !botSimRef.current) return;
    if (hostState.phase === 'question') {
      botSimRef.current.scheduleAnswersForQuestion(hostState.questionIndex);
    } else if (hostState.phase === 'boss') {
      botSimRef.current.triggerBossFinaleNotes();
    }
  }, [hostState.botsAdded, hostState.phase, hostState.questionIndex]);

  // Setup MQTT-over-WSS Transport for Host Room
  useEffect(() => {
    const transport = new MqttRoomTransport({
      role: 'host',
      roomCode: hostState.roomCode,
      initialBrokerIndex: hostStateRef.current.brokerIndex,
      callbacks: {
        onStatusChange: (status, activeBroker, rtt) => {
          setConnStatus(status);
          setLatencyMs(rtt);
          setHostState((prev) => {
            if (prev.brokerIndex === activeBroker) return prev;
            const updated = { ...prev, brokerIndex: activeBroker };
            saveHostState(updated);
            return updated;
          });
        },
        onJoinReceived: applyJoin,
        onAnswerReceived: applyAnswer,
        onNoteReceived: applyNote,
      },
    });

    transportRef.current = transport;
    const autoDiscover = initialBrokerIndex === null;
    void transport.start(autoDiscover).then(() => {
      transport.publishStateImmediate(
        buildBroadcastPayload(hostStateRef.current),
      );
    });

    return () => {
      transport.destroy();
      transportRef.current = null;
    };
  }, [hostState.roomCode, initialBrokerIndex, applyJoin, applyAnswer, applyNote]);

  // 1-second Countdown Timer Loop during 'question' phase
  useEffect(() => {
    if (hostState.phase !== 'question' || hostState.timerPaused) return;

    const timer = window.setInterval(() => {
      setHostState((prev) => {
        if (prev.phase !== 'question' || prev.timerPaused) return prev;
        const nextSec = Math.max(0, prev.remainingSec - 1);
        const nextPhase = nextSec === 0 ? 'reveal' : 'question';
        const next: HostPersistedState = {
          ...prev,
          remainingSec: nextSec,
          phase: nextPhase,
          updatedAt: Date.now(),
        };
        saveHostState(next);
        if (nextPhase === 'reveal') {
          transportRef.current?.publishStateImmediate(
            buildBroadcastPayload(next),
          );
        } else {
          transportRef.current?.publishStateThrottled(
            buildBroadcastPayload(next),
          );
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [hostState.phase, hostState.timerPaused, hostState.questionIndex]);

  const handleStartOperation = () => {
    setHostState((prev) => {
      const next: HostPersistedState = {
        ...prev,
        phase: 'question',
        questionIndex: 0,
        remainingSec: QUESTIONS[0].durationSec,
        timerPaused: false,
        questionStartedAt: Date.now(),
        updatedAt: Date.now(),
      };
      saveHostState(next);
      transportRef.current?.publishStateImmediate(buildBroadcastPayload(next));
      return next;
    });
  };

  const handleTogglePause = () => {
    setHostState((prev) => {
      const next: HostPersistedState = {
        ...prev,
        timerPaused: !prev.timerPaused,
        updatedAt: Date.now(),
      };
      saveHostState(next);
      transportRef.current?.publishStateImmediate(buildBroadcastPayload(next));
      return next;
    });
  };

  const handleRevealResults = () => {
    setHostState((prev) => {
      const next: HostPersistedState = {
        ...prev,
        phase: 'reveal',
        timerPaused: false,
        updatedAt: Date.now(),
      };
      saveHostState(next);
      transportRef.current?.publishStateImmediate(buildBroadcastPayload(next));
      return next;
    });
  };

  const handleNextTask = () => {
    setHostState((prev) => {
      const nextIdx = prev.questionIndex + 1;
      if (nextIdx >= 7) {
        const { nextNotes, added } = ensureKirtasiyeRescued(prev.notes);
        const next: HostPersistedState = {
          ...prev,
          phase: 'boss',
          questionIndex: 7,
          remainingSec: QUESTIONS[7].durationSec,
          timerPaused: false,
          notes: nextNotes,
          notifyCount: prev.notifyCount + (added ? 1 : 0),
          updatedAt: Date.now(),
        };
        saveHostState(next);
        transportRef.current?.publishStateImmediate(buildBroadcastPayload(next));
        return next;
      }

      const nextTask = QUESTIONS[nextIdx];
      const next: HostPersistedState = {
        ...prev,
        phase: 'question',
        questionIndex: nextIdx,
        remainingSec: nextTask.durationSec,
        timerPaused: false,
        questionStartedAt: Date.now(),
        updatedAt: Date.now(),
      };
      saveHostState(next);
      transportRef.current?.publishStateImmediate(buildBroadcastPayload(next));
      return next;
    });
  };

  const handleShowPodium = () => {
    setHostState((prev) => {
      const next: HostPersistedState = {
        ...prev,
        phase: 'podium',
        updatedAt: Date.now(),
      };
      saveHostState(next);
      transportRef.current?.publishStateImmediate(buildBroadcastPayload(next));
      return next;
    });
  };

  const handleBackToBossFinale = () => {
    setHostState((prev) => {
      const next: HostPersistedState = {
        ...prev,
        phase: 'boss',
        updatedAt: Date.now(),
      };
      saveHostState(next);
      transportRef.current?.publishStateImmediate(buildBroadcastPayload(next));
      return next;
    });
  };

  const handleResetRoom = () => {
    botSimRef.current?.reset();
    clearHostState(hostState.roomCode);
    const freshCode = generateRoomCode();
    setActiveHostRoomCode(freshCode);
    const freshState = createFreshHostState(freshCode, hostState.brokerIndex);
    saveHostState(freshState);
    setHostState(freshState);
  };

  const handleSelectBroker = (nextBroker: number) => {
    transportRef.current?.switchBroker(nextBroker);
    setHostState((prev) => {
      const next = { ...prev, brokerIndex: nextBroker, updatedAt: Date.now() };
      saveHostState(next);
      return next;
    });
  };

  const handleToggleBots = () => {
    if (hostState.botsAdded) {
      botSimRef.current?.reset();
      const botIds = new Set(CLASSROOM_BOTS.map((b) => b.playerId));
      const botNames = new Set(CLASSROOM_BOTS.map((b) => b.nickname));

      setHostState((prev) => {
        const remainingPlayers: Record<string, PlayerRecord> = {};
        Object.entries(prev.players).forEach(([id, p]) => {
          if (!p.isBot && !botIds.has(id)) {
            remainingPlayers[id] = p;
          }
        });

        const remainingAnswers: Record<string, PlayerAnswer> = {};
        Object.entries(prev.answers).forEach(([key, ans]) => {
          if (!botIds.has(ans.playerId)) {
            remainingAnswers[key] = ans;
          }
        });

        const remainingNotes = prev.notes.filter(
          (n) =>
            n.isInitial ||
            n.isRecoveredKirtasiye ||
            !n.author ||
            !botNames.has(n.author),
        );

        const next: HostPersistedState = {
          ...prev,
          players: remainingPlayers,
          answers: remainingAnswers,
          notes: remainingNotes,
          botsAdded: false,
          updatedAt: Date.now(),
        };
        saveHostState(next);
        transportRef.current?.publishStateImmediate(buildBroadcastPayload(next));
        return next;
      });
      return;
    }

    // If bots are added directly during Boss Finale, seed realistic round scores so Leaderboard & Podium look complete
    if (hostState.phase === 'boss') {
      setHostState((prev) => {
        const seededPlayers = { ...prev.players };
        const now = Date.now();
        CLASSROOM_BOTS.forEach((bot, idx) => {
          if (!seededPlayers[bot.playerId]) {
            const correctCount = Math.max(4, 7 - Math.floor(idx / 5));
            const maxStreak = Math.max(2, 6 - Math.floor(idx / 4));
            const seededScore = Math.max(
              2400,
              8950 - idx * 175 - Math.floor(Math.random() * 45),
            );
            const seededAvgMs = 2100 + idx * 240 + Math.floor(Math.random() * 180);
            seededPlayers[bot.playerId] = {
              playerId: bot.playerId,
              nickname: bot.nickname,
              avatarColor: pickAvatarColor(bot.nickname),
              score: seededScore,
              streak: maxStreak,
              maxStreak,
              correctCount,
              answeredCount: 7,
              totalResponseMs: seededAvgMs * 7,
              joinedAt: now + idx,
              lastSeenAt: now,
              isBot: true,
              sentNoteCount: 0,
            };
          }
        });
        const next: HostPersistedState = {
          ...prev,
          players: seededPlayers,
          botsAdded: true,
          updatedAt: now,
        };
        saveHostState(next);
        transportRef.current?.publishStateImmediate(buildBroadcastPayload(next));
        return next;
      });
    } else {
      setHostState((prev) => {
        const next = { ...prev, botsAdded: true, updatedAt: Date.now() };
        saveHostState(next);
        return next;
      });
    }

    botSimRef.current?.spawnClassroomBots(() => {
      const current = hostStateRef.current;
      if (current.phase === 'question') {
        botSimRef.current?.scheduleAnswersForQuestion(current.questionIndex);
      } else if (current.phase === 'boss') {
        botSimRef.current?.triggerBossFinaleNotes();
      }
    });
  };

  const joinUrl = useMemo(
    () => buildPlayerJoinUrl(hostState.roomCode, hostState.brokerIndex),
    [hostState.roomCode, hostState.brokerIndex],
  );

  const sortedPlayers = useMemo(() => {
    const arr = Object.values(hostState.players);
    arr.sort((a, b) => a.joinedAt - b.joinedAt);
    return arr;
  }, [hostState.players]);

  const broadcastSnapshot = useMemo(
    () => buildBroadcastPayload(hostState),
    [hostState],
  );

  const currentOptionCounts = useMemo<Record<OptionId, number>>(() => {
    const counts: Record<OptionId, number> = { A: 0, B: 0, C: 0, D: 0 };
    Object.values(hostState.answers).forEach((ans) => {
      if (ans.questionIndex === hostState.questionIndex) {
        counts[ans.optionId] = (counts[ans.optionId] ?? 0) + 1;
      }
    });
    return counts;
  }, [hostState.answers, hostState.questionIndex]);

  const activeTask = QUESTIONS[hostState.questionIndex] ?? QUESTIONS[0];

  return (
    <div className="min-h-[100dvh] bg-[#0B1120] text-slate-100">
      <HostTopBar
        connectionStatus={connStatus}
        brokerIndex={hostState.brokerIndex}
        latencyMs={latencyMs}
        roomCode={hostState.roomCode}
        onSelectBroker={handleSelectBroker}
        onResetRoom={handleResetRoom}
      />

      {hostState.phase === 'lobby' && (
        <HostLobby
          roomCode={hostState.roomCode}
          joinUrl={joinUrl}
          players={sortedPlayers}
          botsAdded={hostState.botsAdded}
          onStartOperation={handleStartOperation}
          onToggleBots={handleToggleBots}
          onSwitchToMobileJoin={(code) =>
            onSwitchToMobileJoin(code, hostState.brokerIndex)
          }
        />
      )}

      {(hostState.phase === 'question' || hostState.phase === 'reveal') && (
        <HostArena
          roomCode={hostState.roomCode}
          phase={hostState.phase}
          task={activeTask}
          remainingSec={hostState.remainingSec}
          timerPaused={hostState.timerPaused}
          totalPlayers={sortedPlayers.length}
          answeredCount={broadcastSnapshot.answeredCount}
          recentResponders={broadcastSnapshot.recentResponders}
          optionCounts={currentOptionCounts}
          botsAdded={hostState.botsAdded}
          onTogglePause={handleTogglePause}
          onRevealResults={handleRevealResults}
          onNextTask={handleNextTask}
          onAddBots={handleToggleBots}
        />
      )}

      {hostState.phase === 'boss' && (
        <HostBossFinale
          roomCode={hostState.roomCode}
          totalPlayers={sortedPlayers.length}
          notes={hostState.notes}
          notifyCount={hostState.notifyCount}
          topLeaderboard={broadcastSnapshot.topLeaderboard}
          botsAdded={hostState.botsAdded}
          onShowPodium={handleShowPodium}
          onAddBots={handleToggleBots}
        />
      )}

      {hostState.phase === 'podium' && (
        <HostPodium
          roomCode={hostState.roomCode}
          totalPlayers={sortedPlayers.length}
          totalNotes={hostState.notes.length}
          topLeaderboard={broadcastSnapshot.topLeaderboard}
          onBackToBossFinale={handleBackToBossFinale}
          onResetOperation={handleResetRoom}
        />
      )}
    </div>
  );
}

interface MobilePlayerControllerProps {
  roomCode: string | null;
  initialBrokerIndex: number | null;
  onSetRoomCode: (roomCode: string) => void;
  onOpenHostMode: () => void;
}

function MobilePlayerController({
  roomCode,
  initialBrokerIndex,
  onSetRoomCode,
  onOpenHostMode,
}: MobilePlayerControllerProps) {
  const [profile, setProfile] = useState<PlayerLocalProfile>(() =>
    loadOrCreatePlayerProfile(),
  );
  const [progress, setProgress] = useState<PlayerRoomProgress>(() =>
    roomCode
      ? loadPlayerRoomProgress(roomCode)
      : {
          roomCode: '',
          joined: false,
          submittedAnswers: {},
          sentNotes: [],
        },
  );
  const [remoteState, setRemoteState] = useState<BroadcastGameState | null>(
    null,
  );
  const [connStatus, setConnStatus] = useState<ConnectionStatus>(
    roomCode ? 'connecting' : 'offline',
  );
  const [latencyMs, setLatencyMs] = useState<number>(18);
  const [questionEnteredAt, setQuestionEnteredAt] = useState<number>(() =>
    Date.now(),
  );

  const transportRef = useRef<MqttRoomTransport | null>(null);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const lastSeenQuestionRef = useRef<number>(-1);
  const resyncedMissingSnapshotRef = useRef<boolean>(false);

  useEffect(() => {
    if (roomCode) {
      setProgress(loadPlayerRoomProgress(roomCode));
      setRemoteState(null);
      resyncedMissingSnapshotRef.current = false;
    }
  }, [roomCode]);

  const requestScreenWakeLock = useCallback(async () => {
    try {
      if ('wakeLock' in navigator && document.visibilityState === 'visible') {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
      }
    } catch {
      // Ignore WakeLock errors on unsupported browsers
    }
  }, []);

  useEffect(() => {
    void requestScreenWakeLock();
    const onVisChange = () => {
      if (document.visibilityState === 'visible') {
        void requestScreenWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      if (wakeLockRef.current) {
        void wakeLockRef.current.release().catch(() => undefined);
        wakeLockRef.current = null;
      }
    };
  }, [requestScreenWakeLock]);

  useEffect(() => {
    if (!roomCode) {
      setConnStatus('offline');
      return;
    }

    let cancelled = false;
    setConnStatus('connecting');

    const startRoomConnection = async () => {
      let targetBroker = initialBrokerIndex;
      if (targetBroker === null) {
        const discovered = await discoverBrokerWithRetainedRoom(roomCode);
        if (cancelled) return;
        targetBroker = discovered.brokerIndex;
        if (discovered.initialState) {
          setRemoteState(discovered.initialState);
          if (discovered.initialState.phase === 'question') {
            lastSeenQuestionRef.current = discovered.initialState.questionIndex;
            setQuestionEnteredAt(Date.now());
          }
        }
      }

      if (cancelled) return;

      const transport = new MqttRoomTransport({
        role: 'player',
        roomCode,
        initialBrokerIndex: targetBroker ?? 0,
        callbacks: {
          onStatusChange: (status, _b, rtt) => {
            setConnStatus(status);
            setLatencyMs(rtt);
            if (status === 'connected') {
              const currentProfile = loadOrCreatePlayerProfile();
              const currentProgress = loadPlayerRoomProgress(roomCode);
              if (currentProgress.joined && currentProfile.nickname) {
                transport.publishJoin({
                  playerId: currentProfile.playerId,
                  nickname: currentProfile.nickname,
                  ts: Date.now(),
                });
              }
            }
          },
          onStateReceived: (incoming) => {
            if (!incoming || incoming.roomCode !== roomCode.toUpperCase()) {
              return;
            }
            setRemoteState(incoming);
            if (
              incoming.phase === 'question' &&
              incoming.questionIndex !== lastSeenQuestionRef.current
            ) {
              lastSeenQuestionRef.current = incoming.questionIndex;
              setQuestionEnteredAt(Date.now());
            }

            const currentProfile = loadOrCreatePlayerProfile();
            const currentProgress = loadPlayerRoomProgress(roomCode);
            if (
              currentProgress.joined &&
              currentProfile.nickname &&
              !incoming.playerSnapshots?.[currentProfile.playerId] &&
              !resyncedMissingSnapshotRef.current
            ) {
              resyncedMissingSnapshotRef.current = true;
              transport.publishJoin({
                playerId: currentProfile.playerId,
                nickname: currentProfile.nickname,
                ts: Date.now(),
              });
            }
          },
        },
      });

      transportRef.current = transport;
      await transport.start(false);
    };

    void startRoomConnection();

    return () => {
      cancelled = true;
      if (transportRef.current) {
        transportRef.current.destroy();
        transportRef.current = null;
      }
    };
  }, [roomCode, initialBrokerIndex]);

  const handleJoinSubmit = (targetRoomCode: string, nickname: string) => {
    void requestScreenWakeLock();
    const upperRoom = targetRoomCode.toUpperCase();
    const updatedProfile = savePlayerProfile({
      ...profile,
      nickname,
    });
    setProfile(updatedProfile);

    const baseProgress = loadPlayerRoomProgress(upperRoom);
    const updatedProgress: PlayerRoomProgress = {
      ...baseProgress,
      roomCode: upperRoom,
      joined: true,
    };
    savePlayerRoomProgress(updatedProgress);
    setProgress(updatedProgress);

    if (roomCode?.toUpperCase() !== upperRoom) {
      onSetRoomCode(upperRoom);
      return;
    }

    transportRef.current?.publishJoin({
      playerId: updatedProfile.playerId,
      nickname: updatedProfile.nickname,
      ts: Date.now(),
    });
  };

  const handleSelectOption = (optionId: OptionId) => {
    if (!remoteState || remoteState.phase !== 'question') return;
    const qIndex = remoteState.questionIndex;
    if (progress.submittedAnswers[qIndex]) return;

    const elapsedMs = Math.max(300, Date.now() - questionEnteredAt);
    const updatedProgress: PlayerRoomProgress = {
      ...progress,
      joined: true,
      submittedAnswers: {
        ...progress.submittedAnswers,
        [qIndex]: {
          optionId,
          elapsedMs,
          submittedAt: Date.now(),
        },
      },
    };
    savePlayerRoomProgress(updatedProgress);
    setProgress(updatedProgress);

    transportRef.current?.publishAnswer({
      playerId: profile.playerId,
      nickname: profile.nickname || 'Geliştirici',
      questionIndex: qIndex,
      optionId,
      elapsedMs,
    });
  };

  const handleSendNote = (baslik: string, icerik: string) => {
    const updatedProgress: PlayerRoomProgress = {
      ...progress,
      sentNotes: [
        ...progress.sentNotes,
        { baslik, icerik, sentAt: Date.now() },
      ],
    };
    savePlayerRoomProgress(updatedProgress);
    setProgress(updatedProgress);

    transportRef.current?.publishNote({
      playerId: profile.playerId,
      nickname: profile.nickname || 'Geliştirici',
      baslik,
      icerik,
      ts: Date.now(),
    });
  };

  const mySnapshot = remoteState?.playerSnapshots?.[profile.playerId];
  const myScore = mySnapshot?.s ?? 0;
  const myStreak = mySnapshot?.st ?? 0;
  const myMaxStreak = mySnapshot?.ms ?? 0;
  const myCorrect = mySnapshot?.c ?? 0;
  const myRank = mySnapshot?.r ?? null;
  const phase = remoteState?.phase ?? 'lobby';
  const activeQuestionIndex = remoteState?.questionIndex ?? 0;
  const activeTask = QUESTIONS[activeQuestionIndex] ?? QUESTIONS[0];
  const submittedForCurrent =
    progress.submittedAnswers[activeQuestionIndex]?.optionId ?? null;

  const isJoined = Boolean(roomCode && progress.joined && profile.nickname);
  const mySentNotesCount = Math.max(
    mySnapshot?.n ?? 0,
    progress.sentNotes.length,
  );

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-[#0B1120] text-slate-100">
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
        {/* Mobile Top Status Bar */}
        <header className="mb-3 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1E293B] bg-[#131C31] px-3 py-1.5 text-xs font-bold text-slate-200">
            <span
              className={`h-2 w-2 rounded-full ${
                connStatus === 'connected'
                  ? 'bg-[#10B981]'
                  : roomCode
                    ? 'bg-[#F97316] animate-pulse'
                    : 'bg-slate-500'
              }`}
            />
            <span className="font-mono">
              {roomCode ? `ODA: ${roomCode} · ${latencyMs}ms` : 'ODA BEKLENİYOR'}
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/45 bg-[#10B981]/15 px-3 py-1.5 text-xs font-extrabold text-[#10B981]">
            <Icon icon="lucide:flame" className="h-3.5 w-3.5 text-[#F97316]" />
            <span>
              Seri: {formatStreakMultiplier(myStreak)} · {myScore} Puan
            </span>
          </div>
        </header>

        {/* Mobile Phase Body */}
        {!isJoined || phase === 'lobby' ? (
          <MobileJoin
            roomCode={roomCode}
            profile={profile}
            joined={isJoined}
            totalPlayers={remoteState?.totalPlayers ?? 0}
            onJoinSubmit={handleJoinSubmit}
            onOpenHostMode={onOpenHostMode}
          />
        ) : phase === 'question' || phase === 'reveal' ? (
          <MobileCodeTask
            task={activeTask}
            phase={phase}
            remainingSec={remoteState?.remainingSec ?? activeTask.durationSec}
            selectedOptionId={submittedForCurrent}
            onSelectOption={handleSelectOption}
          />
        ) : phase === 'boss' ? (
          <MobileAddNoteForm
            nickname={profile.nickname}
            totalPlayers={remoteState?.totalPlayers ?? 30}
            sentNotesCount={mySentNotesCount}
            onSendNote={handleSendNote}
          />
        ) : (
          <MobileFinalScore
            nickname={profile.nickname}
            avatarColor={profile.avatarColor}
            score={myScore}
            rank={myRank}
            correctCount={myCorrect}
            maxStreak={myMaxStreak}
            sentNotesCount={mySentNotesCount}
          />
        )}
      </div>
    </div>
  );
}
