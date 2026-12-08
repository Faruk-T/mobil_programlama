import { useEffect, useState, type ReactNode } from 'react';

export type RebuildVisualState = 'rebuild' | 'exempt' | 'neutral';

export interface RebuildBoxProps {
  state: RebuildVisualState;
  count?: number;
  labelPrefix?: string;
  inlineBadge?: boolean;
  className?: string;
  children: ReactNode;
}

export function RebuildBox({
  state,
  count = 0,
  labelPrefix,
  inlineBadge = false,
  className = '',
  children,
}: RebuildBoxProps) {
  const [flashing, setFlashing] = useState(false);

  useEffect(() => {
    if (state !== 'rebuild' || count <= 0) return;
    setFlashing(true);
    const id = window.setTimeout(() => setFlashing(false), 620);
    return () => window.clearTimeout(id);
  }, [state, count]);

  const badgeText = labelPrefix
    ? `${labelPrefix} · Rebuild: ${count}`
    : `Rebuild: ${count}`;

  if (inlineBadge) {
    if (state === 'rebuild') {
      return (
        <span
          className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#F97316] px-1.5 py-0.5 text-[9px] font-bold leading-none text-white shadow-sm ${
            flashing ? 'animate-rebuild-flash' : ''
          }`}
        >
          {badgeText}
        </span>
      );
    }
    if (state === 'exempt') {
      return (
        <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#10B981] px-1.5 py-0.5 text-[9px] font-bold leading-none text-white shadow-sm">
          {badgeText}
        </span>
      );
    }
    return null;
  }

  const borderClasses =
    state === 'rebuild'
      ? `border-[1.5px] border-[#F97316] bg-white shadow-[0_0_0_2px_rgba(249,115,22,0.14)] ${
          flashing ? 'animate-rebuild-flash' : ''
        }`
      : state === 'exempt'
        ? 'border border-[#10B981]/50 bg-white'
        : 'border border-slate-200/90 bg-white';

  return (
    <div className={`relative rounded-xl transition-all duration-200 ${borderClasses} ${className}`}>
      {children}
      {state === 'rebuild' && (
        <span className="pointer-events-none absolute right-2 top-2 inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#F97316] px-1.5 py-0.5 text-[9px] font-bold leading-none text-white shadow-sm">
          {badgeText}
        </span>
      )}
      {state === 'exempt' && (
        <span className="pointer-events-none absolute right-2 top-2 inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#10B981] px-1.5 py-0.5 text-[9px] font-bold leading-none text-white shadow-sm">
          {badgeText}
        </span>
      )}
    </div>
  );
}
