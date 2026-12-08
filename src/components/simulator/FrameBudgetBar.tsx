import { Icon } from '@iconify/react';

export interface FrameBudgetBarProps {
  frameMs: number;
  budgetMs?: number;
  statusLabel: string;
  subtitle: string;
  severity: 'bottleneck' | 'optimized' | 'warning';
}

export function FrameBudgetBar({
  frameMs,
  budgetMs = 16,
  statusLabel,
  subtitle,
  severity,
}: FrameBudgetBarProps) {
  const isBottleneck = severity === 'bottleneck';
  const isWarning = severity === 'warning';

  const containerStyle = isBottleneck
    ? 'border-[#EF4444]/40 bg-[#EF4444]/10'
    : isWarning
      ? 'border-[#F97316]/40 bg-[#F97316]/10'
      : 'border-[#10B981]/40 bg-[#10B981]/10';

  const accentText = isBottleneck
    ? 'text-[#F87171]'
    : isWarning
      ? 'text-[#FB923C]'
      : 'text-[#10B981]';

  const barFill = isBottleneck
    ? 'bg-[#EF4444]'
    : isWarning
      ? 'bg-[#F97316]'
      : 'bg-[#10B981]';

  const subtitleText = isBottleneck
    ? 'text-[#FCA5A5]/90'
    : isWarning
      ? 'text-[#FDBA74]/90'
      : 'text-slate-300/90';

  const fillPercent = isBottleneck
    ? Math.min(100, Math.max(82, Math.round((frameMs / 52) * 100)))
    : Math.min(100, Math.max(20, Math.round((frameMs / budgetMs) * 78)));

  const iconName =
    isBottleneck || isWarning ? 'lucide:alert-triangle' : 'lucide:check-circle-2';

  return (
    <div className={`rounded-xl border px-4 py-3 transition-colors duration-300 ${containerStyle}`}>
      <div className={`flex items-center gap-2 text-sm font-bold ${accentText}`}>
        <Icon icon={iconName} className="h-4 w-4 shrink-0" />
        <span>
          {frameMs} ms / {budgetMs} ms · {statusLabel}
        </span>
      </div>

      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#0B1120]/75">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barFill}`}
          style={{ width: `${fillPercent}%` }}
        />
      </div>

      <p className={`mt-2 text-xs font-medium ${subtitleText}`}>{subtitle}</p>
    </div>
  );
}
