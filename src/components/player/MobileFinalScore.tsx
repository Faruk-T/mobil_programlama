import { Icon } from '@iconify/react';
import { GOLDEN_RULES } from '../../data/questions';

export interface MobileFinalScoreProps {
  nickname: string;
  avatarColor: string;
  score: number;
  rank: number | null;
  correctCount: number;
  maxStreak: number;
  sentNotesCount: number;
}

export function MobileFinalScore({
  nickname,
  avatarColor,
  score,
  rank,
  correctCount,
  maxStreak,
  sentNotesCount,
}: MobileFinalScoreProps) {
  return (
    <div className="flex flex-1 flex-col justify-between gap-4">
      <div className="rounded-2xl border border-[#1E293B] bg-[#131C31] p-5 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-3 py-1 text-xs font-extrabold text-[#10B981]">
          <Icon icon="lucide:trophy" className="h-3.5 w-3.5 text-[#F59E0B]" />
          <span>OPERASYON TAMAMLANDI · 60 FPS</span>
        </div>

        <div
          className="mx-auto mt-4 flex h-16 w-16 items-center justify-center rounded-full text-2xl font-extrabold uppercase text-white shadow-lg"
          style={{ backgroundColor: avatarColor }}
        >
          {nickname.charAt(0) || 'G'}
        </div>

        <h1 className="mt-3 text-xl font-extrabold text-white">{nickname}</h1>

        {rank && (
          <div className="mt-1 font-mono text-sm font-extrabold text-[#F97316]">
            Sınıf Sıralaması: #{rank}
          </div>
        )}

        <div className="mt-3 font-mono text-3xl font-extrabold text-[#10B981]">
          {score} Puan
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-[#1E293B] bg-[#0B1120]/70 p-2.5">
            <div className="text-[10px] font-semibold text-slate-400">Doğru</div>
            <div className="mt-0.5 font-mono text-sm font-extrabold text-[#10B981]">
              {correctCount}/7
            </div>
          </div>
          <div className="rounded-xl border border-[#1E293B] bg-[#0B1120]/70 p-2.5">
            <div className="text-[10px] font-semibold text-slate-400">
              En İyi Seri
            </div>
            <div className="mt-0.5 font-mono text-sm font-extrabold text-[#F97316]">
              {Math.max(1, maxStreak)}x
            </div>
          </div>
          <div className="rounded-xl border border-[#1E293B] bg-[#0B1120]/70 p-2.5">
            <div className="text-[10px] font-semibold text-slate-400">
              Canlı Not
            </div>
            <div className="mt-0.5 font-mono text-sm font-extrabold text-white">
              +{sentNotesCount}
            </div>
          </div>
        </div>
      </div>

      {/* Pocket Cheat Sheet: 3 Golden Rules */}
      <div className="rounded-2xl border border-[#1E293B] bg-[#131C31] p-4">
        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
          Hafta 10 Özeti · 3 Altın Kural
        </div>
        <div className="mt-2.5 space-y-2">
          {GOLDEN_RULES.map((g) => (
            <div
              key={g.number}
              className="rounded-xl border border-[#1E293B] bg-[#0B1120]/65 px-3 py-2 text-xs"
            >
              <span className="font-bold text-[#F97316]">{g.title}: </span>
              <span className="font-semibold text-white">{g.rule}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
