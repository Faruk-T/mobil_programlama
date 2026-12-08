import { Icon } from '@iconify/react';
import type { LeaderboardEntry } from '../../types/game';
import { GOLDEN_RULES, TEAM_CREDITS } from '../../data/questions';

export interface HostPodiumProps {
  roomCode: string;
  totalPlayers: number;
  totalNotes: number;
  topLeaderboard: LeaderboardEntry[];
  onBackToBossFinale: () => void;
  onResetOperation: () => void;
}

export function HostPodium({
  roomCode,
  totalPlayers,
  totalNotes,
  topLeaderboard,
  onBackToBossFinale,
  onResetOperation,
}: HostPodiumProps) {
  const first = topLeaderboard[0];
  const second = topLeaderboard[1];
  const third = topLeaderboard[2];
  const runnersUp = topLeaderboard.slice(3, 5);

  return (
    <div className="flex min-h-[calc(100dvh-53px)] flex-col justify-between">
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-6 pb-8 sm:px-7">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#10B981]/40 bg-[#10B981]/12 px-3 py-1 text-xs font-extrabold tracking-wider text-[#10B981]">
              <Icon icon="lucide:shield-check" className="h-4 w-4" />
              <span>OPERASYON BAŞARIYLA TAMAMLANDI · ODA {roomCode}</span>
            </div>
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              <span className="text-[#10B981]">60 FPS</span> Şampiyonlar Podyumu
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Kayıp &ldquo;Kırtasiye&rdquo; notu kurtarıldı, 48 ms darboğazı 9 ms
              seviyesine indirildi ve tüm birim testleri doğrulandı.
            </p>
          </div>

          {/* Class Telemetry Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-[#1E293B] bg-[#131C31] px-4 py-2.5">
              <div className="text-[11px] font-semibold text-slate-400">
                Kare Çizim Süresi
              </div>
              <div className="mt-0.5 font-mono text-base font-extrabold text-[#10B981]">
                48 ms → 9 ms (60 FPS)
              </div>
            </div>
            <div className="rounded-xl border border-[#1E293B] bg-[#131C31] px-4 py-2.5">
              <div className="text-[11px] font-semibold text-slate-400">
                Canlı NotDeposu
              </div>
              <div className="mt-0.5 font-mono text-base font-extrabold text-white">
                {totalNotes} Not · {totalPlayers} Geliştirici
              </div>
            </div>
            <div className="rounded-xl border border-[#1E293B] bg-[#131C31] px-4 py-2.5">
              <div className="text-[11px] font-semibold text-slate-400">
                flutter test
              </div>
              <div className="mt-0.5 font-mono text-base font-extrabold text-[#10B981]">
                4/4 PASS (%100)
              </div>
            </div>
          </div>
        </div>

        {/* Top 3 Podium Stage */}
        <section className="mt-7 rounded-2xl border border-[#1E293B] bg-[#131C31] p-6">
          {topLeaderboard.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Podyum verisi bulunamadı.
            </div>
          ) : (
            <div className="grid grid-cols-1 items-end gap-5 md:grid-cols-3">
              {/* 2nd Place */}
              <div className="order-2 md:order-1">
                {second ? (
                  <div className="flex flex-col items-center rounded-2xl border border-slate-600/50 bg-[#0B1120]/80 p-5 text-center">
                    <span className="rounded-full border border-slate-500/50 bg-slate-500/15 px-3 py-0.5 text-xs font-extrabold text-slate-300">
                      #2 İKİNCİ
                    </span>
                    <div
                      className="mt-3 flex h-14 w-14 items-center justify-center rounded-full text-xl font-extrabold uppercase text-white shadow-lg"
                      style={{ backgroundColor: second.avatarColor }}
                    >
                      {second.nickname.charAt(0)}
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold text-white">
                      {second.nickname}
                    </h3>
                    <div className="mt-1 font-mono text-xl font-extrabold text-[#10B981]">
                      {second.score} Puan
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-xs font-bold text-slate-400">
                      <span>{second.correctCount}/7 Doğru</span>
                      <span>·</span>
                      <span className="text-[#F97316]">
                        Streak {Math.max(1, second.maxStreak)}x
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="hidden md:block" />
                )}
              </div>

              {/* 1st Place Champion */}
              <div className="order-1 md:order-2">
                {first && (
                  <div className="flex flex-col items-center rounded-2xl border-2 border-[#F59E0B] bg-[#0B1120] p-6 text-center shadow-[0_0_35px_rgba(245,158,11,0.16)]">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B]/20 px-3.5 py-1 text-xs font-extrabold text-[#FBBF24]">
                      <Icon icon="lucide:trophy" className="h-4 w-4" />
                      <span>#1 STATE KURTARMA ŞAMPİYONU</span>
                    </div>
                    <div
                      className="mt-4 flex h-18 w-18 items-center justify-center rounded-full text-2xl font-extrabold uppercase text-white ring-4 ring-[#F59E0B]/40"
                      style={{ backgroundColor: first.avatarColor }}
                    >
                      {first.nickname.charAt(0)}
                    </div>
                    <h3 className="mt-3 text-2xl font-extrabold text-white">
                      {first.nickname}
                    </h3>
                    <div className="mt-1 font-mono text-2xl font-extrabold text-[#10B981]">
                      {first.score} Puan
                    </div>
                    <div className="mt-2.5 flex items-center gap-2 text-xs font-bold">
                      <span className="rounded-md bg-[#10B981]/15 px-2.5 py-1 text-[#10B981]">
                        {first.correctCount}/7 Doğru
                      </span>
                      <span className="rounded-md bg-[#F97316]/15 px-2.5 py-1 text-[#FDBA74]">
                        Streak {Math.max(1, first.maxStreak)}x
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* 3rd Place */}
              <div className="order-3">
                {third ? (
                  <div className="flex flex-col items-center rounded-2xl border border-[#F97316]/45 bg-[#0B1120]/80 p-5 text-center">
                    <span className="rounded-full border border-[#F97316]/40 bg-[#F97316]/15 px-3 py-0.5 text-xs font-extrabold text-[#FDBA74]">
                      #3 ÜÇÜNCÜ
                    </span>
                    <div
                      className="mt-3 flex h-14 w-14 items-center justify-center rounded-full text-xl font-extrabold uppercase text-white shadow-lg"
                      style={{ backgroundColor: third.avatarColor }}
                    >
                      {third.nickname.charAt(0)}
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold text-white">
                      {third.nickname}
                    </h3>
                    <div className="mt-1 font-mono text-xl font-extrabold text-[#10B981]">
                      {third.score} Puan
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-xs font-bold text-slate-400">
                      <span>{third.correctCount}/7 Doğru</span>
                      <span>·</span>
                      <span className="text-[#F97316]">
                        Streak {Math.max(1, third.maxStreak)}x
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="hidden md:block" />
                )}
              </div>
            </div>
          )}

          {/* 4th & 5th Honor Roll */}
          {runnersUp.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#1E293B] pt-5 sm:grid-cols-2">
              {runnersUp.map((entry) => (
                <div
                  key={entry.playerId}
                  className="flex items-center justify-between rounded-xl border border-[#1E293B] bg-[#0B1120]/65 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-slate-400">
                      #{entry.rank}
                    </span>
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold uppercase text-white"
                      style={{ backgroundColor: entry.avatarColor }}
                    >
                      {entry.nickname.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">
                        {entry.nickname}
                      </div>
                      <div className="text-xs text-slate-400">
                        {entry.correctCount}/7 Doğru · Streak{' '}
                        {Math.max(1, entry.maxStreak)}x
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-base font-extrabold text-[#10B981]">
                    {entry.score} Puan
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Week 10 Three Golden Rules Summary */}
        <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {GOLDEN_RULES.map((g) => (
            <div
              key={g.number}
              className="rounded-2xl border border-[#1E293B] bg-[#131C31] p-5"
            >
              <div className="inline-flex items-center gap-1.5 rounded-md bg-[#F97316]/15 px-2.5 py-0.5 text-xs font-extrabold text-[#F97316]">
                <span>{g.title}</span>
              </div>
              <h3 className="mt-2.5 text-base font-extrabold text-white">
                &ldquo;{g.rule}&rdquo;
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {g.detail}
              </p>
            </div>
          ))}
        </section>
      </main>

      {/* Docked Host Footer Bar */}
      <footer className="border-t border-[#1E293B] bg-[#0D1526] px-4 py-3.5 sm:px-7">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium text-slate-400">{TEAM_CREDITS}</div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToBossFinale}
              className="inline-flex items-center gap-2 rounded-xl border border-[#334155] bg-[#131C31] px-4 py-2.5 text-sm font-bold text-white transition hover:border-slate-400 hover:bg-[#1E293B]"
            >
              <span>Boss Finaline Dön</span>
            </button>

            <button
              type="button"
              onClick={onResetOperation}
              className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-extrabold text-[#052E16] transition hover:bg-[#059669] active:scale-[0.99]"
            >
              <Icon icon="lucide:refresh-cw" className="h-4 w-4" />
              <span>Yeni Operasyon Başlat</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
