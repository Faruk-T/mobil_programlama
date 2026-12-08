import { useState, type FormEvent } from 'react';
import { Icon } from '@iconify/react';
import type { PlayerLocalProfile } from '../../types/game';
import { GOLDEN_RULES } from '../../data/questions';

export interface MobileJoinProps {
  roomCode: string;
  profile: PlayerLocalProfile;
  joined: boolean;
  totalPlayers: number;
  onJoinSubmit: (nickname: string) => void;
}

export function MobileJoin({
  roomCode,
  profile,
  joined,
  totalPlayers,
  onJoinSubmit,
}: MobileJoinProps) {
  const [nickname, setNickname] = useState(profile.nickname);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (trimmed.length < 2) {
      setError('Lütfen en az 2 karakterli bir isim veya takma ad girin.');
      return;
    }
    setError('');
    onJoinSubmit(trimmed);
  };

  if (joined && profile.nickname) {
    return (
      <div className="flex flex-1 flex-col justify-between gap-5">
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
            Tahtadaki sunucu <strong className="text-slate-200">Operasyonu Başlat</strong>{' '}
            düğmesine bastığında ilk kod avı sorusu ekranına otomatik düşecek.
          </p>

          <div className="mt-4 rounded-xl border border-[#1E293B] bg-[#0B1120]/70 px-4 py-3 text-xs font-semibold text-slate-300">
            Sınıfta Bağlı Geliştirici:{' '}
            <strong className="font-mono text-[#10B981]">
              {Math.max(1, totalPlayers)}/30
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
    <div className="flex flex-1 flex-col justify-center">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#1E293B] bg-[#131C31] p-5 shadow-xl"
      >
        <div className="inline-flex items-center gap-2 rounded-lg border border-[#F97316]/40 bg-[#F97316]/12 px-3 py-1 font-mono text-xs font-extrabold text-[#F97316]">
          <span>ODA: {roomCode}</span>
        </div>

        <h1 className="mt-3 text-xl font-extrabold tracking-tight text-white">
          16ms · Öğrenci Kumandası
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Canlı durum yönetimi hata avına ve Boss Finali not kurtarma
          operasyonuna katılmak için adını gir.
        </p>

        <div className="mt-5">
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
            <p className="mt-1.5 text-xs font-semibold text-[#F87171]">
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
  );
}
