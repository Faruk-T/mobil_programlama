import { useEffect, useState, type FormEvent } from 'react';
import { Icon } from '@iconify/react';
import type { PlayerLocalProfile } from '../../types/game';
import { GOLDEN_RULES } from '../../data/questions';

export interface MobileJoinProps {
  roomCode: string | null;
  profile: PlayerLocalProfile;
  joined: boolean;
  totalPlayers: number;
  onJoinSubmit: (roomCode: string, nickname: string) => void;
  onOpenHostMode?: () => void;
}

export function MobileJoin({
  roomCode,
  profile,
  joined,
  totalPlayers,
  onJoinSubmit,
  onOpenHostMode,
}: MobileJoinProps) {
  const [roomInput, setRoomInput] = useState(roomCode ?? '');
  const [nickname, setNickname] = useState(profile.nickname);
  const [error, setError] = useState('');

  useEffect(() => {
    if (roomCode) {
      setRoomInput(roomCode);
    }
  }, [roomCode]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedRoom = roomInput
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    const trimmedName = nickname.trim();

    if (cleanedRoom.length !== 4) {
      setError('Lütfen tahtadaki 4 haneli Oda Kodunu eksiksiz girin (Örn: K7M2).');
      return;
    }
    if (trimmedName.length < 2) {
      setError('Lütfen en az 2 karakterli bir isim veya takma ad girin.');
      return;
    }
    setError('');
    onJoinSubmit(cleanedRoom, trimmedName);
  };

  if (joined && roomCode && profile.nickname) {
    const activeTotal = Math.max(1, totalPlayers);
    const targetCap = Math.max(30, activeTotal);

    return (
      <div className="flex flex-1 flex-col justify-between gap-4">
        <div className="rounded-2xl border border-[#1E293B] bg-[#131C31] p-5 text-center">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-xl font-extrabold uppercase text-white shadow-lg"
            style={{ backgroundColor: profile.avatarColor }}
          >
            {profile.nickname.charAt(0)}
          </div>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-3 py-1 text-xs font-bold text-[#10B981]">
            <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
            <span>ODA {roomCode} · Bağlantı Hazır</span>
          </div>

          <h2 className="mt-3 text-xl font-extrabold text-white">
            Hoş geldin, {profile.nickname}!
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Tahtadaki sunucu{' '}
            <strong className="text-slate-200">Operasyonu Başlat</strong>{' '}
            düğmesine bastığında ilk kod avı sorusu ekranına otomatik düşecek.
          </p>

          <div className="mt-4 rounded-xl border border-[#1E293B] bg-[#0B1120]/70 px-4 py-3 text-xs font-semibold text-slate-300">
            Sınıfta Bağlı Geliştirici:{' '}
            <strong className="font-mono text-[#10B981]">
              {activeTotal}/{targetCap}
            </strong>
          </div>
        </div>

        {/* Warm-up Golden Rules Card */}
        <div className="rounded-2xl border border-[#F97316]/35 bg-[#F97316]/10 p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FDBA74]">
            <Icon icon="lucide:zap" className="h-4 w-4 text-[#F97316]" />
            <span>Operasyon Öncesi 3 Altın Kural</span>
          </div>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
            {GOLDEN_RULES.map((item) => (
              <li key={item.number} className="flex items-start gap-2">
                <span className="mt-0.5 font-mono font-bold text-[#10B981]">
                  {item.number}.
                </span>
                <span>
                  <strong>{item.rule}</strong>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col justify-between gap-4">
      <div className="my-auto">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#1E293B] bg-[#131C31] p-5 shadow-xl"
        >
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#F97316]/40 bg-[#F97316]/12 px-3 py-1 font-mono text-xs font-extrabold text-[#F97316]">
            <span>{roomCode ? `ODA: ${roomCode}` : 'MOBİL ÖĞRENCİ GİRİŞİ'}</span>
          </div>

          <h1 className="mt-3 text-xl font-extrabold tracking-tight text-white">
            16ms · Öğrenci Kumandası
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Canlı durum yönetimi hata avına ve Boss Finali not kurtarma
            operasyonuna katılmak için oda kodunu ve adını gir.
          </p>

          <div className="mt-4">
            <label
              htmlFor="student-room-code"
              className="block text-xs font-bold text-slate-300"
            >
              4 Haneli Oda Kodu
            </label>
            <input
              id="student-room-code"
              type="text"
              inputMode="text"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={4}
              value={roomInput}
              onChange={(e) =>
                setRoomInput(
                  e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
                )
              }
              placeholder="Örn: K7M2"
              className="mt-1.5 min-h-[52px] w-full rounded-xl border border-[#1E293B] bg-[#0B1120] px-4 font-mono text-base font-extrabold uppercase tracking-widest text-white placeholder:font-sans placeholder:font-medium placeholder:tracking-normal placeholder:text-slate-500 focus:border-[#F97316] focus:outline-none"
            />
          </div>

          <div className="mt-3.5">
            <label
              htmlFor="student-nickname"
              className="block text-xs font-bold text-slate-300"
            >
              Adın veya Takma Adın
            </label>
            <input
              id="student-nickname"
              type="text"
              autoComplete="nickname"
              maxLength={22}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Örn: Asude, Faruk, Tamer..."
              className="mt-1.5 min-h-[52px] w-full rounded-xl border border-[#1E293B] bg-[#0B1120] px-4 text-base font-semibold text-white placeholder:text-slate-500 focus:border-[#10B981] focus:outline-none"
            />
            {error && (
              <p className="mt-2 text-xs font-semibold text-[#F87171]">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-5 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-base font-extrabold text-[#052E16] shadow-[0_0_24px_rgba(16,185,129,0.3)] transition hover:bg-[#059669] active:scale-[0.99]"
          >
            <Icon icon="lucide:log-in" className="h-5 w-5" />
            <span>Operasyona Katıl</span>
          </button>
        </form>
      </div>

      {onOpenHostMode && (
        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={onOpenHostMode}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-400 underline-offset-4 transition hover:text-slate-200 hover:underline"
          >
            <Icon icon="lucide:laptop" className="h-3.5 w-3.5" />
            <span>Projeksiyon (Tahta) Modunda Aç</span>
          </button>
        </div>
      )}
    </div>
  );
}
