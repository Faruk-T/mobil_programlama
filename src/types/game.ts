export type AppMode = 'host' | 'player';

export type GamePhase = 'lobby' | 'question' | 'reveal' | 'boss' | 'podium';

export type OptionId = 'A' | 'B' | 'C' | 'D';

export type SimulatorScenarioMode =
  | 'counter-broken'
  | 'counter-fixed'
  | 'page-setstate-lag'
  | 'scoped-const-fast'
  | 'valuenotifier-envelope-bug'
  | 'valuenotifier-spread-fixed'
  | 'inherited-initstate-error'
  | 'inherited-build-fixed'
  | 'provider-wrong-ancestor'
  | 'provider-root-fixed'
  | 'consumer-watch-read'
  | 'selector-precision'
  | 'boss-live-feed';

export interface NoteItem {
  id: string;
  baslik: string;
  icerik: string;
  author?: string;
  isRecoveredKirtasiye?: boolean;
  isInitial?: boolean;
  createdAt: number;
}

export interface QuestionOption {
  id: OptionId;
  text: string;
}

export interface SchoolAnalogy {
  icon: string;
  badgeTitle: string;
  shortHint: string;
  fullExplanation: string;
  goldenRule?: string;
}

export interface QuestionTask {
  index: number;
  round: 1 | 2 | 3 | 4;
  taskLabel: string;
  title: string;
  mobileSubtitle: string;
  prompt: string;
  codeLines: string[];
  highlightLines: number[];
  options: QuestionOption[];
  correctOptionId: OptionId;
  durationSec: number;
  analogy: SchoolAnalogy;
  simulatorProblemMode: SimulatorScenarioMode;
  simulatorSolvedMode: SimulatorScenarioMode;
  simulatorCaptionProblem: string;
  simulatorCaptionSolved: string;
  isBossFinale?: boolean;
}

export interface PlayerAnswer {
  playerId: string;
  nickname: string;
  questionIndex: number;
  optionId: OptionId;
  elapsedMs: number;
  isCorrect: boolean;
  pointsAwarded: number;
  streakAfter: number;
  answeredAt: number;
}

export interface PlayerRecord {
  playerId: string;
  nickname: string;
  avatarColor: string;
  score: number;
  streak: number;
  maxStreak: number;
  correctCount: number;
  answeredCount: number;
  joinedAt: number;
  lastSeenAt: number;
  isBot?: boolean;
  sentNoteCount: number;
  totalResponseMs?: number;
}

export interface LeaderboardEntry {
  playerId: string;
  nickname: string;
  avatarColor: string;
  score: number;
  streak: number;
  maxStreak: number;
  correctCount: number;
  answeredCount: number;
  rank: number;
  avgResponseMs?: number;
  sentNoteCount?: number;
}

export interface CompactPlayerSnapshot {
  /** Total score */
  s: number;
  /** Current streak count */
  st: number;
  /** Max streak count */
  ms: number;
  /** Correct answer count */
  c: number;
  /** Answered question count */
  a: number;
  /** Current leaderboard rank (1-based) */
  r: number;
  /** Sent notes in Boss Finale */
  n: number;
}

export interface RecentResponderChip {
  playerId: string;
  nickname: string;
  avatarColor: string;
}

export interface BroadcastGameState {
  roomCode: string;
  brokerIndex: number;
  phase: GamePhase;
  questionIndex: number;
  remainingSec: number;
  timerPaused: boolean;
  questionStartedAt: number;
  totalPlayers: number;
  answeredCount: number;
  recentResponders: RecentResponderChip[];
  optionCounts?: Record<OptionId, number>;
  topLeaderboard: LeaderboardEntry[];
  playerSnapshots: Record<string, CompactPlayerSnapshot>;
  notesCount: number;
  notifyCount: number;
  updatedAt: number;
}

export interface HostPersistedState {
  roomCode: string;
  brokerIndex: number;
  phase: GamePhase;
  questionIndex: number;
  remainingSec: number;
  timerPaused: boolean;
  questionStartedAt: number;
  players: Record<string, PlayerRecord>;
  /** Keyed by `${playerId}_${questionIndex}` to prevent duplicate submissions */
  answers: Record<string, PlayerAnswer>;
  notes: NoteItem[];
  notifyCount: number;
  botsAdded: boolean;
  updatedAt: number;
}

export interface PlayerLocalProfile {
  playerId: string;
  nickname: string;
  avatarColor: string;
}

export interface PlayerRoomProgress {
  roomCode: string;
  joined: boolean;
  /** Keyed by questionIndex */
  submittedAnswers: Record<
    number,
    {
      optionId: OptionId;
      elapsedMs: number;
      submittedAt: number;
    }
  >;
  sentNotes: Array<{
    baslik: string;
    icerik: string;
    sentAt: number;
  }>;
}

export interface JoinPayload {
  playerId: string;
  nickname: string;
  ts: number;
  isBot?: boolean;
}

export interface AnswerPayload {
  playerId: string;
  nickname?: string;
  questionIndex: number;
  optionId: OptionId;
  elapsedMs: number;
}

export interface NotePayload {
  playerId: string;
  nickname: string;
  baslik: string;
  icerik: string;
  ts?: number;
}

export interface BrokerEndpoint {
  index: number;
  name: string;
  url: string;
  portLabel: string;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'offline';
