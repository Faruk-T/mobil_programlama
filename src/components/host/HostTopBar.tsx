import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import type { ConnectionStatus } from '../../types/game';
import { WSS_BROKERS } from '../../network/mqttTransport';
import { getDisplayRepoAddress } from '../../utils/url';

export interface HostTopBarProps {
  connectionStatus: ConnectionStatus;
  brokerIndex: number;
  latencyMs: number;
  roomCode: string;
  onSelectBroker: (brokerIndex: number) => void;
  onResetRoom: () => void;
}

export function HostTopBar({
  connectionStatus,
  brokerIndex,
  latencyMs,
  roomCode,
  onSelectBroker,
  onResetRoom,
}: HostTopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const rightClusterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen && !confirmResetOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        rightClusterRef.current &&
        !rightClusterRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
        setConfirmResetOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen, confirmResetOpen]);

  const isConnected = connectionStatus === 'connected';
  const isConnecting =
    connectionStatus === 'connecting' || connectionStatus === 'reconnecting';

  const badgeStyle = isConnected
    ? 'border-[#10B981]/45 bg-[#10B981]/15 text-[#10B981]'
    : isConnecting
      ? 'border-[#F97316]/45 bg-[#F97316]/15 text-[#FB923C]'
      : 'border-slate-600 bg-[#131C31] text-slate-300';

  const dotStyle = isConnected
    ? 'bg-[#10B981] shadow-[0_0_8px_#10B981]'
    : isConnecting
      ? 'bg-[#F97316] animate-pulse'
      : 'bg-slate-400';

  const statusText = isConnected
    ? `WSS Bağlı · ${latencyMs}ms`
    : isConnecting
      ? 'WSS Bağlanıyor...'
      : 'Yerel Mod · Hazır';

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E293B] bg-[#0B1120]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 sm:px-7">
        {/* Left Course Badge */}
        <div className="inline-flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#131C31] px-3 py-1.5 text-xs font-bold tracking-wide text-slate-100">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 fill-[#38BDF8]"
          >
            <path d="M14.314 0L2.3 12 6 15.7 21.684.013h-7.357zm.014 11.072L7.857 17.53l6.47 6.47H21.7l-6.46-6.468 6.46-6.46h-7.37z" />
          </svg>
          <span>MOBİL PROGRAMLAMA · HAFTA 10</span>
        </div>

        {/* Center Browser URL Pill */}
        <div className="hidden lg:flex w-full max-w-md items-center justify-between rounded-lg border border-[#1E293B] bg-[#131C31] px-3.5 py-1.5 text-xs text-slate-300">
          <Icon icon="lucide:globe" className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-medium tracking-tight text-slate-200">
            {getDisplayRepoAddress()}
          </span>
          <Icon icon="lucide:lock" className="h-3.5 w-3.5 text-slate-400" />
        </div>

        {/* Right WSS Status Dropdown + Quick Room Reset + 60 FPS HOST Badge */}
        <div className="relative flex items-center gap-2" ref={rightClusterRef}>
          <button
            type="button"
            onClick={() => {
              setConfirmResetOpen(false);
              setMenuOpen((prev) => !prev);
            }}
            title="WSS Sunucusunu Değiştir"
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors hover:brightness-110 ${badgeStyle}`}
          >
            <span className={`h-2 w-2 rounded-full ${dotStyle}`} />
            <span>{statusText}</span>
            <Icon icon="lucide:chevron-down" className="h-3.5 w-3.5 opacity-75" />
          </button>

          {/* Compact Yeni Oda Quick Reset Button */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setConfirmResetOpen((prev) => !prev);
            }}
            title={`Mevcut odayı (${roomCode}) sıfırla ve yeni oda aç`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F97316]/40 bg-[#131C31] px-2.5 py-1.5 text-xs font-bold text-[#FDBA74] transition-colors hover:border-[#F97316] hover:bg-[#F97316]/15"
          >
            <Icon icon="lucide:rotate-ccw" className="h-3.5 w-3.5 text-[#F97316]" />
            <span>Yeni Oda</span>
          </button>

          <div className="hidden sm:inline-flex items-center rounded-lg border border-[#1E293B] bg-[#131C31] px-3 py-1.5 text-xs font-bold tracking-wide text-slate-300">
            60 FPS · HOST
          </div>

          {/* Confirmation Popover for Quick Room Reset */}
          {confirmResetOpen && (
            <div className="absolute right-0 top-11 z-50 w-72 rounded-xl border border-[#F97316]/45 bg-[#131C31] p-3.5 shadow-2xl">
              <div className="flex items-center gap-2 text-xs font-extrabold text-white">
                <Icon
                  icon="lucide:alert-triangle"
                  className="h-4 w-4 shrink-0 text-[#F97316]"
                />
                <span>Yeni Oda Başlatılsın mı?</span>
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-300">
                Mevcut <strong className="font-mono text-white">ODA: {roomCode}</strong>{' '}
                kaydı temizlenecek ve yeni 4 haneli oda koduyla temiz Lobi
                başlatılacak.
              </p>
              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-1.5 text-xs font-bold text-slate-300 transition hover:text-white"
                >
                  İptal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmResetOpen(false);
                    onResetRoom();
                  }}
                  className="rounded-lg bg-[#F97316] px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#EA580C]"
                >
                  Evet, Sıfırla
                </button>
              </div>
            </div>
          )}

          {/* WSS Broker Selection Popover */}
          {menuOpen && (
            <div className="absolute right-0 top-11 z-50 w-72 rounded-xl border border-[#1E293B] bg-[#131C31] p-2 shadow-2xl">
              <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                MQTT-over-WSS Sunucu Seçimi
              </div>
              <div className="space-y-1">
                {WSS_BROKERS.map((broker) => {
                  const active = broker.index === brokerIndex;
                  return (
                    <button
                      key={broker.index}
                      type="button"
                      onClick={() => {
                        onSelectBroker(broker.index);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-[#10B981]/15 font-bold text-[#10B981]'
                          : 'text-slate-300 hover:bg-[#0B1120]/70 hover:text-white'
                      }`}
                    >
                      <div>
                        <div>
                          #{broker.index} · {broker.name}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400">
                          Port {broker.portLabel}
                        </div>
                      </div>
                      {active && (
                        <Icon icon="lucide:check" className="h-4 w-4 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
