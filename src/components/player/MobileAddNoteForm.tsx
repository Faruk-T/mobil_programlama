import { useState, type FormEvent } from 'react';
import { Icon } from '@iconify/react';

export interface MobileAddNoteFormProps {
  nickname: string;
  totalPlayers: number;
  sentNotesCount: number;
  onSendNote: (baslik: string, icerik: string) => void;
}

export function MobileAddNoteForm({
  nickname,
  totalPlayers,
  sentNotesCount,
  onSendNote,
}: MobileAddNoteFormProps) {
  const [baslik, setBaslik] = useState(
    sentNotesCount === 0 ? nickname || 'Kırtasiye' : '',
  );
  const [icerik, setIcerik] = useState(
    sentNotesCount === 0 ? 'Defter, kalem · Selector ile 60 FPS' : '',
  );
  const [justSent, setJustSent] = useState(sentNotesCount > 0);
  const [cooldown, setCooldown] = useState(false);

  const maxNotesPerStudent = 3;
  const reachedLimit = sentNotesCount >= maxNotesPerStudent;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = baslik.trim();
    const cleanBody = icerik.trim();
    if (!cleanTitle || !cleanBody || cooldown || reachedLimit) return;

    onSendNote(cleanTitle, cleanBody);
    setJustSent(true);
    setCooldown(true);
    setBaslik('');
    setIcerik('');
    window.setTimeout(() => setCooldown(false), 1200);
  };

  return (
    <div className="flex flex-1 flex-col justify-between gap-5">
      <div>
        {/* Boss Finale Header */}
        <div className="flex items-center gap-2">
          <Icon icon="lucide:crown" className="h-5 w-5 text-[#F59E0B]" />
          <h1 className="text-lg font-extrabold tracking-tight text-white">
            Tur 4 · Canlı Boss Finali
          </h1>
        </div>
        <p className="mt-0.5 text-xs font-medium text-slate-400">
          {Math.max(1, totalPlayers)}/30 Geliştirici Aktif · Notunu Tahtaya
          Gönder!
        </p>

        {/* Yeni Not Ekle Card (inputs strictly >= 16px text-base to prevent iOS zoom) */}
        <form
          onSubmit={handleSubmit}
          className="mt-4 rounded-2xl border border-[#1E293B] bg-[#131C31] p-4 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-white">Yeni Not Ekle</h2>
            <span className="font-mono text-[11px] font-semibold text-slate-400">
              {sentNotesCount}/{maxNotesPerStudent} gönderildi
            </span>
          </div>

          <div className="mt-3.5">
            <label
              htmlFor="note-title-input"
              className="block text-xs font-semibold text-slate-300"
            >
              Başlık
            </label>
            <input
              id="note-title-input"
              type="text"
              maxLength={32}
              value={baslik}
              onChange={(e) => setBaslik(e.target.value)}
              disabled={reachedLimit}
              placeholder="Örn: Kırtasiye veya Adın"
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#1E293B] bg-[#0B1120] px-3.5 text-base font-medium text-white placeholder:text-slate-500 focus:border-[#10B981] focus:outline-none disabled:opacity-50"
            />
          </div>

          <div className="mt-3">
            <label
              htmlFor="note-body-input"
              className="block text-xs font-semibold text-slate-300"
            >
              İçerik
            </label>
            <input
              id="note-body-input"
              type="text"
              maxLength={64}
              value={icerik}
              onChange={(e) => setIcerik(e.target.value)}
              disabled={reachedLimit}
              placeholder="Örn: Defter, kalem · Selector ile 60 FPS"
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#1E293B] bg-[#0B1120] px-3.5 text-base font-medium text-white placeholder:text-slate-500 focus:border-[#10B981] focus:outline-none disabled:opacity-50"
            />
          </div>

          <p className="mt-2.5 text-[11.5px] font-medium text-slate-400">
            Selector sayesinde sadece sayaç güncellenir, arama kutusu Rebuild: 0
            kalır!
          </p>

          <button
            type="submit"
            disabled={
              reachedLimit || cooldown || !baslik.trim() || !icerik.trim()
            }
            className="mt-4 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-extrabold text-[#052E16] shadow-[0_0_22px_rgba(16,185,129,0.28)] transition hover:bg-[#059669] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon icon="lucide:send" className="h-4 w-4" />
            <span>
              {reachedLimit
                ? 'Maksimum Not Gönderildi'
                : 'NotDeposu.ekle() · Tahtaya Gönder'}
            </span>
          </button>
        </form>
      </div>

      {/* Confirmation Pills Matching Mockup 1 Right Phone */}
      {justSent && (
        <div className="flex flex-col items-center gap-2.5 pb-1 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#10B981] px-5 py-2.5 text-xs font-extrabold text-[#052E16] shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <Icon icon="lucide:check" className="h-4 w-4 stroke-[3]" />
            <span>Tahtadaki Listeye Eklendi!</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#10B981]">
            <Icon icon="lucide:check-circle-2" className="h-3.5 w-3.5" />
            <span>Not başarıyla gönderildi · Simülatörde Canlı İzle</span>
          </div>
        </div>
      )}
    </div>
  );
}
