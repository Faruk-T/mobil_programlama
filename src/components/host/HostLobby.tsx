import { useState, type FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Icon } from '@iconify/react';
import type { PlayerRecord } from '../../types/game';
import { TEAM_CREDITS } from '../../data/questions';
import { sanitizeRoomCode } from '../../utils/url';

export interface HostLobbyProps {
  roomCode: string;
  joinUrl: string;
  players: PlayerRecord[];
  botsAdded: boolean;
  onStartOperation: () => void;
  onToggleBots: () => void;
  onSwitchToMobileJoin: (roomCode: string) => void;
}

export function HostLobby({
  roomCode,
  joinUrl,
  players,
  botsAdded,
  onStartOperation,
  onToggleBots,
  onSwitchToMobileJoin,
}: HostLobbyProps) {
  const [copied, setCopied] = useState(false);
  const [manualRoomInput, setManualRoomInput] = useState(roomCode);

  const playerCount = players.length;
  const targetCapacity = Math.max(30, playerCount);
  const fillPercent = Math.min(
    100,
    Math.round((playerCount / targetCapacity) * 100),
  );

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleMobileCodeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeRoomCode(manualRoomInput) ?? roomCode;
    onSwitchToMobileJoin(cleaned);
  };

  return (
    <div className="flex min-h-[calc(100dvh-53px)] flex-col justify-between">
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-6 pb-8 sm:px-7">
        {/* Hero Title & Status Badge */}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
            <span className="text-[#10B981]">16ms</span>{' '}
            <span className="text-[#F97316]">·</span>{' '}
            <span className="text-white">State Kurtarma Operasyonu</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 sm:text-base">
            Durum Yönetimi Simülasyonu &amp; Canlı Hata Avı Arenası
          </p>
          <div className="mt-3.5 inline-flex items-center rounded-lg border border-[#1E293B] bg-[#131C31] px-3.5 py-1 text-xs font-bold tracking-wider text-slate-300">
            LOBİ · BAĞLANTI BEKLENİYOR ({playerCount}/{targetCapacity} Öğrenci
            Katıldı)
          </div>
        </div>

        {/* Mobile Direct Room-Code Entry Box (shown when a phone opens the root URL without ?room=) */}
        <form
          onSubmit={handleMobileCodeSubmit}
          className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#F97316]/40 bg-[#131C31] p-4 md:hidden"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Icon icon="lucide:smartphone" className="h-4 w-4 text-[#F97316]" />
            <span>Telefondan Oda Kodu ile Katıl</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualRoomInput}
              onChange={(e) => setManualRoomInput(e.target.value.toUpperCase())}
              maxLength={6}
              placeholder="ODA KODU"
              className="min-h-[52px] w-36 rounded-xl border border-[#1E293B] bg-[#0B1120] px-3.5 text-center font-mono text-base font-bold uppercase tracking-widest text-white focus:border-[#F97316] focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[52px] flex-1 rounded-xl bg-[#10B981] px-4 text-sm font-extrabold text-[#052E16] transition hover:bg-[#059669] active:scale-[0.99]"
            >
              Kumandaya Geç
            </button>
          </div>
        </form>

        {/* Projector 2-Column Lobby Layout */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Card: QR Code + Room Code */}
          <section className="flex flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#131C31] p-6 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <Icon icon="lucide:scan-line" className="h-5 w-5 text-[#10B981]" />
              <h2 className="text-lg font-bold tracking-tight text-white">
                Telefonla Giriş Yapın
              </h2>
            </div>

            <div className="my-6 flex flex-col items-center">
              {/* Viewfinder Frame around White QR Card */}
              <div className="relative p-4">
                <span className="pointer-events-none absolute left-0 top-0 h-7 w-7 rounded-tl-2xl border-l-[3px] border-t-[3px] border-slate-600" />
                <span className="pointer-events-none absolute right-0 top-0 h-7 w-7 rounded-tr-2xl border-r-[3px] border-t-[3px] border-slate-600" />
                <span className="pointer-events-none absolute bottom-0 left-0 h-7 w-7 rounded-bl-2xl border-b-[3px] border-l-[3px] border-slate-600" />
                <span className="pointer-events-none absolute bottom-0 right-0 h-7 w-7 rounded-br-2xl border-b-[3px] border-r-[3px] border-slate-600" />

                <div className="rounded-2xl bg-white p-4 shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
                  <QRCodeSVG
                    value={joinUrl}
                    size={206}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#0B1120"
                  />
                </div>
              </div>

              {/* Copyable Orange Room Code Box */}
              <button
                type="button"
                onClick={handleCopyInvite}
                title="Katılım bağlantısını panoya kopyala"
                className="mt-4 inline-flex items-center gap-3 rounded-xl border border-[#F97316]/50 bg-[#F97316]/10 px-6 py-2.5 transition hover:border-[#F97316] hover:bg-[#F97316]/15 active:scale-[0.99]"
              >
                <span className="font-mono text-xl font-extrabold tracking-wider text-[#F97316]">
                  ODA: <span className="text-white">{roomCode}</span>
                </span>
                <Icon
                  icon={copied ? 'lucide:check' : 'lucide:copy'}
                  className={`h-4 w-4 ${
                    copied ? 'text-[#10B981]' : 'text-slate-300'
                  }`}
                />
              </button>

              {copied && (
                <span className="mt-1.5 text-xs font-semibold text-[#10B981]">
                  Katılım linki panoya kopyalandı!
                </span>
              )}
            </div>

            {/* Instructions */}
            <div className="text-center">
              <p className="text-sm font-medium text-slate-300">
                Telefon kamerasıyla okutun ve kullanıcı adınızı girin
              </p>
              <p className="mt-2 text-xs text-slate-400">
                1. Kamerayı aç ve tara &nbsp;•&nbsp; 2. İsmini ve takma adını yaz
                &nbsp;•&nbsp; 3. Canlı operasyona katıl
              </p>
              <div className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-[#1E293B] bg-[#0B1120]/70 px-3.5 py-1 text-[11px] font-medium text-slate-400">
                <span>Mobil Web · Kurulumsuz · Safari/Chrome Uyumlu</span>
              </div>
            </div>
          </section>

          {/* Right Card: Joined Developers Grid */}
          <section className="flex flex-col rounded-2xl border border-[#1E293B] bg-[#131C31] p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon icon="lucide:users" className="h-5 w-5 text-[#10B981]" />
                <h2 className="text-lg font-bold tracking-tight text-white">
                  Katılan Geliştiriciler ({playerCount}/{targetCapacity})
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-2 w-36 overflow-hidden rounded-full bg-[#0B1120] sm:w-48">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all duration-500"
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
                <span className="font-mono text-xs font-bold text-[#10B981]">
                  {fillPercent}%
                </span>
              </div>
            </div>

            {playerCount === 0 ? (
              <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#1E293B] bg-[#0B1120]/45 p-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#10B981]/10 text-[#10B981]">
                  <Icon icon="lucide:qr-code" className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-base font-bold text-white">
                  Sınıf Bağlantısı Bekleniyor
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                  Öğrenciler soldaki QR kodu telefon kameralarıyla okuttukça bu
                  ekranda gerçek zamanlı belirecek. Prova veya çevrimdışı sunum
                  için sağ alttaki{' '}
                  <strong className="text-slate-200">Bot Ekle (+30 Bot)</strong>{' '}
                  düğmesini kullanabilirsiniz.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid max-h-[430px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 xl:grid-cols-4">
                {players.map((player) => (
                  <div
                    key={player.playerId}
                    className="flex items-center gap-3 rounded-xl border border-[#1E293B] bg-[#0B1120]/65 px-3.5 py-2.5 transition-colors hover:border-slate-700"
                  >
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold uppercase text-white shadow-sm"
                      style={{ backgroundColor: player.avatarColor }}
                    >
                      {player.nickname.trim().charAt(0) || 'G'}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-white">
                        {player.nickname}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                        <span>Online</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Docked Host Footer Bar */}
      <footer className="border-t border-[#1E293B] bg-[#0D1526] px-4 py-3.5 sm:px-7">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium text-slate-400">{TEAM_CREDITS}</div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartOperation}
              className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-extrabold text-[#052E16] shadow-[0_0_24px_rgba(16,185,129,0.3)] transition hover:bg-[#059669] active:scale-[0.99]"
            >
              <Icon icon="lucide:play" className="h-4 w-4 fill-current" />
              <span>Operasyonu Başlat</span>
            </button>

            <button
              type="button"
              onClick={onToggleBots}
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
          </div>
        </div>
      </footer>
    </div>
  );
}
