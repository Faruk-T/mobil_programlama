import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';

export interface FlutterTestConsoleProps {
  totalNotes: number;
  notifyCount: number;
}

export function FlutterTestConsole({
  totalNotes,
  notifyCount,
}: FlutterTestConsoleProps) {
  const [visibleSteps, setVisibleSteps] = useState(5);
  const [isRunning, setIsRunning] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [runCounter, setRunCounter] = useState(0);

  useEffect(() => {
    setIsRunning(true);
    setVisibleSteps(0);

    const timers: number[] = [];
    for (let step = 1; step <= 5; step++) {
      timers.push(
        window.setTimeout(() => {
          setVisibleSteps(step);
          if (step === 5) {
            setIsRunning(false);
          }
        }, step * 210),
      );
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [runCounter]);

  const effectiveNotify = Math.max(1, notifyCount);

  return (
    <div className="rounded-2xl border border-[#1E293B] bg-[#131C31] p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Icon icon="lucide:laptop" className="h-5 w-5 text-[#38BDF8]" />
          <h2 className="text-base font-bold tracking-tight text-white">
            flutter test · Emülatörsüz Birim Testi
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSource((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#0B1120]/70 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
          >
            <Icon icon="lucide:code-2" className="h-3.5 w-3.5 text-slate-400" />
            <span>{showSource ? 'Çıktıyı Gör' : 'Test Kodu'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowSource(false);
              setRunCounter((c) => c + 1);
            }}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#10B981]/40 bg-[#10B981]/10 px-2.5 py-1 text-xs font-semibold text-[#10B981] transition-colors hover:bg-[#10B981]/20 disabled:opacity-60"
          >
            <Icon
              icon="lucide:rotate-ccw"
              className={`h-3.5 w-3.5 ${isRunning ? 'animate-spin' : ''}`}
            />
            <span>{isRunning ? 'Çalışıyor...' : 'Yeniden Çalıştır'}</span>
          </button>
        </div>
      </div>

      {/* macOS Terminal Window */}
      <div className="mt-3.5 overflow-hidden rounded-xl border border-[#1E293B] bg-[#0B1120]">
        <div className="flex items-center justify-between border-b border-[#1E293B] bg-[#1E293B]/60 px-3.5 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            test/not_deposu_test.dart
          </span>
        </div>

        {showSource ? (
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
            {`test('NotDeposu ekle() hem adedi artırır hem dinleyicilere haber verir', () {
  final depo = NotDeposu(); // Başlangıç: Market, Ödev, Toplantı (3 not)
  var haber = 0;
  depo.addListener(() => haber++);

  depo.ekle(const Not(baslik: 'Kırtasiye', icerik: 'Defter, kalem'));
  // + sınıftan gelen canlı notlar...

  expect(depo.adet, ${totalNotes}); // Hesaplanan getter: _notlar.length
  expect(haber, ${effectiveNotify}); // notifyListeners() optiğe kodlandı!
  expect(() => depo.notlar.clear(), throwsUnsupportedError); // List.unmodifiable
});`}
          </pre>
        ) : (
          <div className="space-y-1.5 p-4 font-mono text-xs sm:text-[12.5px] leading-relaxed">
            <div className="text-slate-200">
              <span className="text-slate-500">$</span> flutter test
              test/not_deposu_test.dart
            </div>

            {visibleSteps >= 1 ? (
              <div className="text-slate-400">00:01 +2: All tests passed!</div>
            ) : (
              <div className="text-[#F97316]">00:00 +0: loading test/not_deposu_test.dart...</div>
            )}

            {visibleSteps >= 2 && (
              <div className="flex items-start gap-2 text-slate-200">
                <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#10B981] text-[#0B1120]">
                  <Icon icon="lucide:check" className="h-3 w-3 stroke-[3]" />
                </span>
                <span>
                  <strong className="text-[#10B981]">PASS:</strong>{' '}
                  expect(depo.adet, {totalNotes}) — cevap doğru
                </span>
              </div>
            )}

            {visibleSteps >= 3 && (
              <div className="flex items-start gap-2 text-slate-200">
                <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#10B981] text-[#0B1120]">
                  <Icon icon="lucide:check" className="h-3 w-3 stroke-[3]" />
                </span>
                <span>
                  <strong className="text-[#10B981]">PASS:</strong>{' '}
                  expect(haber, {effectiveNotify}) — optiğe kodlandı
                  (notifyListeners)
                </span>
              </div>
            )}

            {visibleSteps >= 4 && (
              <div className="flex items-start gap-2 text-slate-200">
                <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#10B981] text-[#0B1120]">
                  <Icon icon="lucide:check" className="h-3 w-3 stroke-[3]" />
                </span>
                <span>
                  <strong className="text-[#10B981]">PASS:</strong>{' '}
                  expect(depo.notlar, isUnmodifiable) — güvenli erişim
                </span>
              </div>
            )}

            {visibleSteps >= 5 && (
              <>
                <div className="flex items-start gap-2 text-slate-200">
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#10B981] text-[#0B1120]">
                    <Icon icon="lucide:check" className="h-3 w-3 stroke-[3]" />
                  </span>
                  <span>
                    <strong className="text-[#10B981]">PASS:</strong> NotDeposu
                    birim testleri başarıyla tamamlandı!
                  </span>
                </div>
                <div className="pt-1 text-slate-400">
                  Test Sonucu: 4/4 Başarılı (100%) · Süre: 1.2s
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
