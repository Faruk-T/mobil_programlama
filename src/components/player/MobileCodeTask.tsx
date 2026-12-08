import { Icon } from '@iconify/react';
import type { GamePhase, OptionId, QuestionTask } from '../../types/game';

export interface MobileCodeTaskProps {
  task: QuestionTask;
  phase: Extract<GamePhase, 'question' | 'reveal'>;
  remainingSec: number;
  selectedOptionId: OptionId | null;
  onSelectOption: (optionId: OptionId) => void;
}

export function MobileCodeTask({
  task,
  phase,
  remainingSec,
  selectedOptionId,
  onSelectOption,
}: MobileCodeTaskProps) {
  const isRevealed = phase === 'reveal';
  const timeExpired = remainingSec <= 0 && !isRevealed;
  const locked = Boolean(selectedOptionId) || isRevealed || timeExpired;

  // Compact circular timer sized so it never clips below the fold
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const fraction = Math.max(
    0,
    Math.min(1, remainingSec / Math.max(1, task.durationSec)),
  );
  const strokeDashoffset = circumference * (1 - fraction);
  const ringColor = isRevealed
    ? '#10B981'
    : remainingSec <= 5
      ? '#EF4444'
      : '#F97316';

  return (
    <div className="flex flex-1 flex-col justify-between gap-2.5">
      <div className="space-y-2">
        {/* Title Row */}
        <div>
          <div className="flex items-center gap-2">
            <Icon
              icon="lucide:gamepad-2"
              className="h-4.5 w-4.5 shrink-0 text-[#38BDF8]"
            />
            <h1 className="text-[15px] font-extrabold tracking-tight text-white sm:text-lg">
              Öğrenci Kumandası · Kod Avı
            </h1>
          </div>
          <p className="mt-0.5 text-[11.5px] font-semibold text-slate-400">
            {task.taskLabel} · {task.mobileSubtitle}
          </p>
        </div>

        {/* Zero-Overflow Mobile Dart Code Box */}
        <div className="overflow-hidden rounded-xl border border-[#1E293B] bg-[#0B1120] py-1.5 font-mono text-[10.5px] leading-snug">
          {task.codeLines.map((line, idx) => {
            const lineNum = idx + 1;
            const isHighlighted = task.highlightLines.includes(lineNum);
            return (
              <div
                key={lineNum}
                className={`flex items-start px-2.5 py-0.5 ${
                  isHighlighted
                    ? 'border-l-2 border-[#F97316] bg-[#F97316]/18 text-white'
                    : 'border-l-2 border-transparent text-slate-300'
                }`}
              >
                <span className="flex w-6 shrink-0 select-none items-center gap-0.5 pr-1 text-slate-500">
                  {isHighlighted ? (
                    <Icon
                      icon="lucide:alert-triangle"
                      className="h-3 w-3 shrink-0 text-[#F97316]"
                    />
                  ) : (
                    <span>{lineNum}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">
                  {line || ' '}
                </span>
              </div>
            );
          })}
        </div>

        {/* Question Prompt */}
        <p className="text-[13px] font-medium leading-snug text-slate-200">
          {task.prompt}
        </p>

        {/* Thumb-Friendly >=52px Option Buttons */}
        <div className="space-y-2">
          {task.options.map((opt) => {
            const isSelected = selectedOptionId === opt.id;
            const isCorrect = opt.id === task.correctOptionId;

            let btnStyle =
              'border-[#1E293B] bg-[#131C31] text-slate-200 hover:border-slate-600';

            if (!isRevealed) {
              if (isSelected) {
                btnStyle =
                  'border-[#10B981] bg-[#10B981]/18 text-white shadow-[0_0_18px_rgba(16,185,129,0.2)]';
              }
            } else {
              if (isCorrect) {
                btnStyle =
                  'border-[#10B981] bg-[#10B981]/20 text-white shadow-[0_0_18px_rgba(16,185,129,0.22)]';
              } else if (isSelected && !isCorrect) {
                btnStyle = 'border-[#EF4444] bg-[#EF4444]/18 text-white';
              } else {
                btnStyle = 'border-[#1E293B]/60 bg-[#131C31]/50 text-slate-400';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={locked}
                onClick={() => onSelectOption(opt.id)}
                className={`flex min-h-[52px] w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left text-[13px] font-bold leading-snug transition active:scale-[0.99] disabled:cursor-default ${btnStyle}`}
              >
                <div className="flex min-w-0 items-start gap-2">
                  <span
                    className={`font-mono font-extrabold ${
                      (isSelected && !isRevealed) || (isRevealed && isCorrect)
                        ? 'text-[#10B981]'
                        : isRevealed && isSelected && !isCorrect
                          ? 'text-[#F87171]'
                          : 'text-slate-400'
                    }`}
                  >
                    {opt.id})
                  </span>
                  <span className="break-words">{opt.text}</span>
                </div>

                {((isSelected && !isRevealed) || (isRevealed && isCorrect)) && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-[#052E16]">
                    <Icon icon="lucide:check" className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                )}

                {isRevealed && isSelected && !isCorrect && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EF4444] text-white">
                    <Icon icon="lucide:x" className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* School Analogy Hint Card */}
        <div className="rounded-xl border border-[#F97316]/45 bg-[#F97316]/12 px-3 py-2">
          <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#FDBA74]">
            <Icon
              icon={task.analogy.icon}
              className="h-3.5 w-3.5 shrink-0 text-[#F97316]"
            />
            <span>{task.analogy.badgeTitle}</span>
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
            {isRevealed ? task.analogy.fullExplanation : task.analogy.shortHint}
          </p>
        </div>
      </div>

      {/* Bottom Circular Countdown Timer */}
      <div className="flex items-center justify-center pb-0.5">
        <div className="relative flex h-[46px] w-[46px] shrink-0 items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 44 44">
            <circle
              cx="22"
              cy="22"
              r={radius}
              fill="none"
              stroke="#1E293B"
              strokeWidth="3.5"
            />
            <circle
              cx="22"
              cy="22"
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-xs font-extrabold leading-none text-white">
              {String(Math.max(0, remainingSec)).padStart(2, '0')}
            </span>
            <span className="text-[8.5px] font-semibold text-slate-400">sn</span>
          </div>
        </div>
      </div>
    </div>
  );
}
