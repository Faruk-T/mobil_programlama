import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '@iconify/react';
import type {
  GamePhase,
  OptionId,
  QuestionTask,
  RecentResponderChip,
} from '../../types/game';
import { TEAM_CREDITS } from '../../data/questions';
import { NotlarimSimulator } from '../simulator/NotlarimSimulator';

export interface HostArenaProps {
  roomCode: string;
  phase: Extract<GamePhase, 'question' | 'reveal'>;
  task: QuestionTask;
  remainingSec: number;
  timerPaused: boolean;
  totalPlayers: number;
  answeredCount: number;
  recentResponders: RecentResponderChip[];
  optionCounts: Record<OptionId, number>;
  botsAdded: boolean;
  onTogglePause: () => void;
  onRevealResults: () => void;
  onNextTask: () => void;
  onAddBots: () => void;
}

const DART_KEYWORDS = new Set([
  'class',
  'extends',
  'return',
  'void',
  'final',
  'const',
  'late',
  'var',
  'int',
  'bool',
  'String',
  'List',
  'super',
]);

function renderDartCodeLine(line: string): ReactNode {
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokenRegex =
    /(@override|"[^"]*"|'[^']*'|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(codePart)) !== null) {
    if (match.index > lastIndex) {
      parts.push(codePart.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token === '@override') {
      parts.push(
        <span key={match.index} className="text-[#38BDF8]">
          {token}
        </span>,
      );
    } else if (token.startsWith('"') || token.startsWith("'")) {
      parts.push(
        <span key={match.index} className="text-[#34D399]">
          {token}
        </span>,
      );
    } else if (DART_KEYWORDS.has(token)) {
      parts.push(
        <span key={match.index} className="font-semibold text-[#FB923C]">
          {token}
        </span>,
      );
    } else if (/^[A-Z]/.test(token)) {
      parts.push(
        <span key={match.index} className="text-[#7DD3FC]">
          {token}
        </span>,
      );
    } else {
      parts.push(
        <span key={match.index} className="text-slate-100">
          {token}
        </span>,
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < codePart.length) {
    parts.push(codePart.slice(lastIndex));
  }

  return (
    <>
      {parts}
      {commentPart && (
        <span className="italic text-slate-400">{commentPart}</span>
      )}
    </>
  );
}

export function HostArena({
  roomCode,
  phase,
  task,
  remainingSec,
  timerPaused,
  totalPlayers,
  answeredCount,
  recentResponders,
  optionCounts,
  botsAdded,
  onTogglePause,
  onRevealResults,
  onNextTask,
  onAddBots,
}: HostArenaProps) {
  const isRevealed = phase === 'reveal';
  const [previewFixedOverride, setPreviewFixedOverride] = useState<boolean | null>(
    null,
  );

  useEffect(() => {
    setPreviewFixedOverride(null);
  }, [task.index, phase]);

  const showSolvedInSimulator =
    previewFixedOverride !== null ? previewFixedOverride : isRevealed;

  const simulatorMode = showSolvedInSimulator
    ? task.simulatorSolvedMode
    : task.simulatorProblemMode;

  const simulatorCaption = showSolvedInSimulator
    ? task.simulatorCaptionSolved
    : task.simulatorCaptionProblem;

  const targetParticipants = totalPlayers > 0 ? totalPlayers : 30;
  const denominator = Math.max(targetParticipants, answeredCount, 1);
  const answerPercent =
    totalPlayers === 0 && answeredCount === 0
      ? 0
      : Math.min(100, Math.round((answeredCount / denominator) * 100));

  // SVG countdown circle metrics
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const timeFraction = Math.max(
    0,
    Math.min(1, remainingSec / Math.max(1, task.durationSec)),
  );
  const strokeDashoffset = circumference * (1 - timeFraction);
  const ringColor = isRevealed
    ? '#10B981'
    : remainingSec <= 5
      ? '#EF4444'
      : '#F97316';

  return (
    <div className="flex min-h-[calc(100dvh-53px)] flex-col justify-between">
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-7 sm:px-7">
        {/* Hero Title & Active Arena Badge */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
              <span className="text-[#10B981]">16ms</span>{' '}
              <span className="text-[#F97316]">·</span>{' '}
              <span className="text-white">State Kurtarma Operasyonu</span>
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Durum Yönetimi Simülasyonu &amp; Canlı Hata Avı Arenası
            </p>
            <div className="mt-3 inline-flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-lg border border-[#1E293B] bg-[#131C31] px-3.5 py-1 text-xs font-bold tracking-wider text-slate-300">
                ARENA · CANLI OPERASYON SÜRÜYOR
              </span>
              <span className="inline-flex items-center rounded-lg border border-[#F97316]/40 bg-[#F97316]/10 px-2.5 py-1 font-mono text-xs font-bold text-[#F97316]">
                ODA: <strong className="ml-1 text-white">{roomCode}</strong>
              </span>
            </div>
          </div>

          {isRevealed &&
            task.simulatorProblemMode !== task.simulatorSolvedMode && (
              <div className="inline-flex items-center rounded-xl border border-[#1E293B] bg-[#131C31] p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewFixedOverride(false)}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    !showSolvedInSimulator
                      ? 'bg-[#EF4444]/20 text-[#F87171]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Hatalı Durum
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFixedOverride(true)}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    showSolvedInSimulator
                      ? 'bg-[#10B981]/20 text-[#10B981]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Optimize Çözüm
                </button>
              </div>
            )}
        </div>

        {/* Split Screen Grid: Left Phone Simulator (4 cols) + Right Code Task Arena (8 cols) */}
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Live Notlarım Phone Preview */}
          <div className="lg:col-span-4">
            <NotlarimSimulator
              mode={simulatorMode}
              caption={simulatorCaption}
            />
          </div>

          {/* Right: Active Task, Code Snippet, Student Progress & Options */}
          <section className="flex flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#131C31] p-5 sm:p-6 lg:col-span-8">
            <div>
              {/* Header + Circular Countdown Timer */}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center rounded-lg border border-[#0EA5E9]/35 bg-[#0EA5E9]/12 px-3 py-1 text-xs font-extrabold tracking-wider text-[#38BDF8]">
                      {task.taskLabel}
                    </span>
                    <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                      {task.title}
                    </h2>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                    {task.prompt}
                  </p>
                </div>

                {/* Circular SVG Countdown Timer */}
                <div className="relative flex h-[70px] w-[70px] shrink-0 items-center justify-center">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 68 68">
                    <circle
                      cx="34"
                      cy="34"
                      r={radius}
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="5"
                    />
                    <circle
                      cx="34"
                      cy="34"
                      r={radius}
                      fill="none"
                      stroke={ringColor}
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-lg font-extrabold leading-none text-white">
                      {remainingSec}
                    </span>
                    <span className="mt-0.5 text-[10px] font-semibold text-slate-400">
                      {timerPaused ? 'durdu' : 'sn'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Line-Numbered Dart Code Block with Orange Bug Highlights */}
              <div className="mt-4 overflow-x-auto rounded-xl border border-[#1E293B] bg-[#0B1120] py-3 font-mono text-xs sm:text-[13px]">
                {task.codeLines.map((line, idx) => {
                  const lineNum = idx + 1;
                  const isHighlighted = task.highlightLines.includes(lineNum);
                  return (
                    <div
                      key={lineNum}
                      className={`flex items-start px-3.5 py-0.5 leading-relaxed ${
                        isHighlighted
                          ? 'border-l-[3px] border-[#F97316] bg-[#F97316]/15'
                          : 'border-l-[3px] border-transparent'
                      }`}
                    >
                      <span className="flex w-10 shrink-0 select-none items-center gap-1 pr-2 text-right text-slate-500">
                        {isHighlighted ? (
                          <span className="text-[#F97316]">→</span>
                        ) : (
                          <span className="w-3" />
                        )}
                        <span>{lineNum}</span>
                      </span>
                      <span className="whitespace-pre text-slate-200">
                        {renderDartCodeLine(line)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Live Student Answer Tracker Bar */}
              <div className="mt-4 rounded-xl border border-[#10B981]/30 bg-[#10B981]/8 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-[220px] flex-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-100">
                        {answeredCount}/{targetParticipants} Öğrenci Cevapladı
                      </span>
                      <span className="font-mono text-[#10B981]">
                        {answerPercent}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#0B1120]">
                      <div
                        className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                        style={{ width: `${answerPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Recent Responders Chips */}
                  {recentResponders.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {recentResponders.slice(0, 5).map((chip) => (
                        <span
                          key={chip.playerId}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#1E293B] bg-[#0B1120]/85 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
                        >
                          <span
                            className="flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-extrabold uppercase text-white"
                            style={{ backgroundColor: chip.avatarColor }}
                          >
                            {chip.nickname.charAt(0)}
                          </span>
                          <span className="max-w-[78px] truncate">
                            {chip.nickname}
                          </span>
                          <Icon
                            icon="lucide:check"
                            className="h-3 w-3 text-[#10B981]"
                          />
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 2x2 Options Grid */}
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {task.options.map((opt) => {
                  const isCorrect = opt.id === task.correctOptionId;
                  const count = optionCounts[opt.id] ?? 0;
                  const pct =
                    answeredCount > 0
                      ? Math.round((count / answeredCount) * 100)
                      : 0;

                  const cardStyle = !isRevealed
                    ? 'border-[#1E293B] bg-[#0B1120]/65 text-slate-200'
                    : isCorrect
                      ? 'border-[#10B981] bg-[#10B981]/15 text-white shadow-[0_0_20px_rgba(16,185,129,0.18)]'
                      : 'border-[#1E293B]/80 bg-[#0B1120]/40 text-slate-400';

                  return (
                    <div
                      key={opt.id}
                      className={`relative overflow-hidden rounded-xl border px-4 py-3.5 transition-all ${cardStyle}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5 text-sm font-semibold leading-snug">
                          <span
                            className={`font-mono font-extrabold ${
                              isRevealed && isCorrect
                                ? 'text-[#10B981]'
                                : 'text-slate-400'
                            }`}
                          >
                            {opt.id})
                          </span>
                          <span>{opt.text}</span>
                        </div>

                        {isRevealed && (
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="font-mono text-xs font-bold">
                              {count} ({pct}%)
                            </span>
                            {isCorrect && (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#10B981] text-[#052E16]">
                                <Icon
                                  icon="lucide:check"
                                  className="h-3.5 w-3.5 stroke-[3]"
                                />
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* School Analogy Banner on Reveal */}
              {isRevealed && (
                <div className="mt-4 rounded-xl border border-[#F97316]/45 bg-[#F97316]/12 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#FDBA74]">
                      <Icon
                        icon={task.analogy.icon}
                        className="h-4 w-4 shrink-0 text-[#F97316]"
                      />
                      <span>{task.analogy.badgeTitle}</span>
                    </div>
                    {task.analogy.goldenRule && (
                      <span className="rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#10B981]">
                        {task.analogy.goldenRule}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200 sm:text-[13px]">
                    {task.analogy.fullExplanation}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Sticky Always-Accessible Docked Host Footer Bar */}
      <footer className="sticky bottom-0 z-30 border-t border-[#1E293B] bg-[#0D1526]/95 px-4 py-3.5 backdrop-blur sm:px-7">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium text-slate-400">{TEAM_CREDITS}</div>

          <div className="flex flex-wrap items-center gap-3">
            {!botsAdded && (
              <button
                type="button"
                onClick={onAddBots}
                className="inline-flex items-center gap-2 rounded-xl border border-[#334155] bg-[#131C31] px-4 py-2.5 text-sm font-bold text-white transition hover:border-slate-400 hover:bg-[#1E293B]"
              >
                <span>Bot Ekle (+30 Bot)</span>
              </button>
            )}

            {!isRevealed ? (
              <>
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#334155] bg-[#131C31] px-4 py-2.5 text-sm font-bold text-white transition hover:border-slate-400 hover:bg-[#1E293B]"
                >
                  <Icon
                    icon={timerPaused ? 'lucide:play' : 'lucide:pause'}
                    className="h-4 w-4 text-[#F97316]"
                  />
                  <span>
                    {timerPaused ? 'Devam Et' : 'Süreyi Durdur'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onRevealResults}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-extrabold text-[#052E16] shadow-[0_0_24px_rgba(16,185,129,0.3)] transition hover:bg-[#059669] active:scale-[0.99]"
                >
                  <Icon icon="lucide:play" className="h-4 w-4 fill-current" />
                  <span>Sonuçları Göster</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onNextTask}
                className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-extrabold text-[#052E16] shadow-[0_0_24px_rgba(16,185,129,0.3)] transition hover:bg-[#059669] active:scale-[0.99]"
              >
                <Icon icon="lucide:arrow-right" className="h-4 w-4" />
                <span>
                  {task.index === 6
                    ? 'Canlı Boss Finaline Geç (Görev 8/8)'
                    : `Sonraki Görev (${task.index + 2}/8)`}
                </span>
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
