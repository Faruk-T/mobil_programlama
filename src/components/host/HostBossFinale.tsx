import { Icon } from '@iconify/react';
import type { LeaderboardEntry, NoteItem } from '../../types/game';
import { TEAM_CREDITS } from '../../data/questions';
import { NotlarimSimulator } from '../simulator/NotlarimSimulator';
import { FlutterTestConsole } from '../simulator/FlutterTestConsole';

export interface HostBossFinaleProps {
  roomCode: string;
  totalPlayers: number;
  notes: NoteItem[];
  notifyCount: number;
  topLeaderboard: LeaderboardEntry[];
  botsAdded: boolean;
  onShowPodium: () => void;
  onAddBots: () => void;
}

export function HostBossFinale({
  roomCode,
  totalPlayers,
  notes,
  notifyCount,
  topLeaderboard,
  botsAdded,
  onShowPodium,
  onAddBots,
}: HostBossFinaleProps) {
  const targetCapacity = Math.max(30, totalPlayers);

  return (
    <div className="flex min-h-[calc(100dvh-53px)] flex-col justify-between">
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-7 sm:px-7">
        {/* Hero Header */}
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
                BOSS FİNALİ · CANLI OPERASYON TAMAMLANDI ({totalPlayers}/
                {targetCapacity} Öğrenci Katıldı)
              </span>
              <span className="inline-flex items-center rounded-lg border border-[#F97316]/40 bg-[#F97316]/10 px-2.5 py-1 font-mono text-xs font-bold text-[#F97316]">
                ODA: <strong className="ml-1 text-white">{roomCode}</strong>
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-[#10B981]/35 bg-[#10B981]/10 px-3.5 py-2 text-xs font-bold text-[#10B981]">
            <Icon icon="lucide:radio" className="h-4 w-4 animate-pulse" />
            <span>
              Canlı Not Akışı Açık · Telefonlardan NotDeposu.ekle() Bekleniyor
            </span>
          </div>
        </div>

        {/* 2-Column Layout: Left Optimized Simulator + Right Leaderboard & flutter test */}
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Optimized 9ms / 60 FPS Simulator with Rescued Kırtasiye & Live Student Notes */}
          <div className="lg:col-span-5">
            <NotlarimSimulator
              mode="boss-live-feed"
              notes={notes}
              notifyCount={notifyCount}
              caption="Durum en yakın ortak ataya taşındı, gereksiz redraw engellendi! (Turuncu: Rebuild, Yeşil: Muaf)"
            />
          </div>

          {/* Right: Top 5 Live Leaderboard + Interactive flutter test Console */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {/* Live Leaderboard Card */}
            <section className="rounded-2xl border border-[#1E293B] bg-[#131C31] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Icon icon="lucide:trophy" className="h-5 w-5 text-[#F59E0B]" />
                  <h2 className="text-lg font-bold tracking-tight text-white">
                    Canlı Liderlik Tablosu (Top 5)
                  </h2>
                </div>

                <span className="rounded-lg border border-[#1E293B] bg-[#0B1120]/70 px-3 py-1 text-xs font-semibold text-slate-300">
                  {totalPlayers} Geliştirici Aktif · %100 Tamamlandı
                </span>
              </div>

              {topLeaderboard.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-[#1E293B] bg-[#0B1120]/50 p-6 text-center text-xs text-slate-400">
                  Henüz puan kaydı oluşmadı. Sağ alttan{' '}
                  <strong className="text-slate-200">Bot Ekle (+30 Bot)</strong>{' '}
                  ile canlı sınıf liderlik tablosunu ve not akışını
                  simüle edebilirsiniz.
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {topLeaderboard.slice(0, 5).map((entry, idx) => {
                    const bestStreak = Math.max(1, entry.maxStreak, entry.streak);
                    const avgSec = (
                      (entry.avgResponseMs ?? 2300 + idx * 350) / 1000
                    ).toFixed(1);

                    return (
                      <div
                        key={entry.playerId}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1E293B]/80 bg-[#0B1120]/55 px-3.5 py-2.5"
                      >
                        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                          <span className="w-5 font-mono text-sm font-bold text-slate-400">
                            {entry.rank}.
                          </span>
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold uppercase text-white"
                            style={{ backgroundColor: entry.avatarColor }}
                          >
                            {entry.nickname.charAt(0)}
                          </div>
                          <span className="truncate text-sm font-bold text-white">
                            {entry.nickname} · {entry.score} Puan
                          </span>

                          <span className="inline-flex items-center rounded-md border border-[#10B981]/40 bg-[#10B981]/15 px-2 py-0.5 text-[11px] font-bold text-[#10B981]">
                            {entry.correctCount}/7 Doğru
                          </span>

                          <span className="inline-flex items-center gap-1 rounded-md border border-[#F97316]/40 bg-[#F97316]/15 px-2 py-0.5 text-[11px] font-bold text-[#FDBA74]">
                            <span>Streak {bestStreak}x</span>
                            {bestStreak >= 4 && (
                              <Icon
                                icon="lucide:flame"
                                className="h-3 w-3 text-[#F97316]"
                              />
                            )}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {(entry.sentNoteCount ?? 0) > 0 && (
                            <span className="rounded-md border border-[#1E293B] bg-[#131C31] px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                              +{entry.sentNoteCount} Not
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-slate-300">
                            <Icon
                              icon="lucide:clock"
                              className="h-3.5 w-3.5 text-slate-400"
                            />
                            <span>Ort. {avgSec} sn</span>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Interactive flutter test Console */}
            <FlutterTestConsole
              totalNotes={notes.length}
              notifyCount={notifyCount}
            />
          </div>
        </div>
      </main>

      {/* Sticky Docked Host Footer Bar with Single Prominent Podyumu Göster CTA */}
      <footer className="sticky bottom-0 z-30 border-t border-[#1E293B] bg-[#0D1526]/95 px-4 py-3.5 backdrop-blur sm:px-7">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium text-slate-400">{TEAM_CREDITS}</div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onAddBots}
              title={
                botsAdded
                  ? 'Eklenen 30 sanal botu listeden temizle'
                  : 'Sınıf simülasyonu için 30 bot ekle'
              }
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                botsAdded
                  ? 'border-[#F97316]/55 bg-[#F97316]/12 text-[#FDBA74] hover:border-[#F97316] hover:bg-[#F97316]/20'
                  : 'border-[#334155] bg-[#131C31] text-white hover:border-slate-400 hover:bg-[#1E293B]'
              }`}
            >
              <Icon
                icon={botsAdded ? 'lucide:x' : 'lucide:bot'}
                className="h-4 w-4"
              />
              <span>
                {botsAdded ? '30 Bot Aktif (Kaldır)' : 'Bot Ekle (+30 Bot)'}
              </span>
            </button>

            <button
              type="button"
              onClick={onShowPodium}
              className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-extrabold text-[#052E16] shadow-[0_0_24px_rgba(16,185,129,0.32)] transition hover:bg-[#059669] active:scale-[0.99]"
            >
              <Icon icon="lucide:trophy" className="h-4 w-4" />
              <span>Podyumu Göster</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
