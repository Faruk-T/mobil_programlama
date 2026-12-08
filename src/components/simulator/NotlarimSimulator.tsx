import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import type { NoteItem, SimulatorScenarioMode } from '../../types/game';
import { INITIAL_NOTES, RECOVERED_KIRTASIYE_NOTE } from '../../data/questions';
import { FrameBudgetBar, type FrameBudgetBarProps } from './FrameBudgetBar';
import { RebuildBox, type RebuildVisualState } from './RebuildBox';

export interface NotlarimSimulatorProps {
  mode: SimulatorScenarioMode;
  notes?: NoteItem[];
  notifyCount?: number;
  caption: string;
}

interface ScenarioTelemetry {
  budget: FrameBudgetBarProps;
  showKirtasiyeInList: boolean;
  searchRebuildState: RebuildVisualState;
  cardRebuildState: RebuildVisualState;
  baseRebuildCount: number;
  appBarBadge?: {
    state: RebuildVisualState;
    count: number;
    prefix?: string;
  };
}

export function NotlarimSimulator({
  mode,
  notes,
  notifyCount = 31,
  caption,
}: NotlarimSimulatorProps) {
  const [searchQuery, setSearchQuery] = useState('Kırtas');
  const [interactiveRebuildBump, setInteractiveRebuildBump] = useState(0);
  const [memoryTapCount, setMemoryTapCount] = useState(3);
  const [uiTapCount, setUiTapCount] = useState(0);

  useEffect(() => {
    setInteractiveRebuildBump(0);
    if (mode === 'counter-broken') {
      setMemoryTapCount(3);
      setUiTapCount(0);
      setSearchQuery('');
    } else if (mode === 'counter-fixed') {
      setMemoryTapCount(3);
      setUiTapCount(3);
      setSearchQuery('');
    } else if (
      mode === 'page-setstate-lag' ||
      mode === 'scoped-const-fast' ||
      mode === 'boss-live-feed' ||
      mode === 'selector-precision'
    ) {
      setSearchQuery('Kırtas');
    } else {
      setSearchQuery('');
    }
  }, [mode]);

  const telemetry = useMemo<ScenarioTelemetry>(() => {
    switch (mode) {
      case 'counter-broken':
        return {
          budget: {
            frameMs: 11,
            statusLabel: 'Ekran Donuk (setState Eksik)',
            subtitle: 'Bellekte _sayi = 3 oldu ama build() tetiklenmedi!',
            severity: 'warning',
          },
          showKirtasiyeInList: false,
          searchRebuildState: 'neutral',
          cardRebuildState: 'neutral',
          baseRebuildCount: 0,
        };
      case 'counter-fixed':
        return {
          budget: {
            frameMs: 9,
            statusLabel: 'Optimize (60 FPS)',
            subtitle: 'setState(() => _sayi++) ile sadece sayaç yenilendi!',
            severity: 'optimized',
          },
          showKirtasiyeInList: false,
          searchRebuildState: 'neutral',
          cardRebuildState: 'neutral',
          baseRebuildCount: 3 + interactiveRebuildBump,
        };
      case 'page-setstate-lag':
        return {
          budget: {
            frameMs: 48,
            statusLabel: 'Kasıyor (21 FPS)',
            subtitle: 'Gereksiz setState Redraw Darboğazı!',
            severity: 'bottleneck',
          },
          showKirtasiyeInList: false,
          searchRebuildState: 'rebuild',
          cardRebuildState: 'rebuild',
          baseRebuildCount: 14 + interactiveRebuildBump,
        };
      case 'scoped-const-fast':
        return {
          budget: {
            frameMs: 10,
            statusLabel: 'Optimize (60 FPS)',
            subtitle: 'Arama durumu daraltıldı, const kartlar çizimden muaf!',
            severity: 'optimized',
          },
          showKirtasiyeInList: false,
          searchRebuildState: 'rebuild',
          cardRebuildState: 'exempt',
          baseRebuildCount: 6 + interactiveRebuildBump,
        };
      case 'valuenotifier-envelope-bug':
        return {
          budget: {
            frameMs: 12,
            statusLabel: 'Dinleyici Uyarılmadı',
            subtitle: 'notlar.value.add(yeni) aynı liste referansını korudu!',
            severity: 'warning',
          },
          showKirtasiyeInList: false,
          searchRebuildState: 'neutral',
          cardRebuildState: 'neutral',
          baseRebuildCount: 0,
        };
      case 'valuenotifier-spread-fixed':
        return {
          budget: {
            frameMs: 9,
            statusLabel: 'Optimize (60 FPS)',
            subtitle: '[...notlar.value, yeni] yeni liste referansı atadı!',
            severity: 'optimized',
          },
          showKirtasiyeInList: true,
          searchRebuildState: 'exempt',
          cardRebuildState: 'neutral',
          baseRebuildCount: 1 + interactiveRebuildBump,
        };
      case 'inherited-initstate-error':
        return {
          budget: {
            frameMs: 42,
            statusLabel: 'Flutter Assertion Hatası',
            subtitle: 'initState içinde NotKapsami.of(context) çağrıldı!',
            severity: 'bottleneck',
          },
          showKirtasiyeInList: false,
          searchRebuildState: 'neutral',
          cardRebuildState: 'neutral',
          baseRebuildCount: 0,
        };
      case 'inherited-build-fixed':
        return {
          budget: {
            frameMs: 10,
            statusLabel: 'Optimize (60 FPS)',
            subtitle: 'NotKapsami.of(context) build() içinde güvenle okundu!',
            severity: 'optimized',
          },
          showKirtasiyeInList: true,
          searchRebuildState: 'neutral',
          cardRebuildState: 'neutral',
          baseRebuildCount: 1,
        };
      case 'provider-wrong-ancestor':
        return {
          budget: {
            frameMs: 14,
            statusLabel: 'Kayıp State ("Kırtasiye Nerede?")',
            subtitle: 'EklemeEkrani ortak NotDeposu sağlayıcısına erişemedi!',
            severity: 'warning',
          },
          showKirtasiyeInList: false,
          searchRebuildState: 'neutral',
          cardRebuildState: 'neutral',
          baseRebuildCount: 0,
        };
      case 'provider-root-fixed':
        return {
          budget: {
            frameMs: 9,
            statusLabel: 'Optimize (60 FPS)',
            subtitle: 'ChangeNotifierProvider MaterialApp üstüne taşındı!',
            severity: 'optimized',
          },
          showKirtasiyeInList: true,
          searchRebuildState: 'exempt',
          cardRebuildState: 'neutral',
          baseRebuildCount: 1 + interactiveRebuildBump,
          appBarBadge: {
            state: 'rebuild',
            count: 1 + interactiveRebuildBump,
            prefix: 'Consumer',
          },
        };
      case 'consumer-watch-read':
        return {
          budget: {
            frameMs: 9,
            statusLabel: 'Optimize (60 FPS)',
            subtitle: 'AppBar Consumer ile izliyor, Kaydet context.read çağırıyor!',
            severity: 'optimized',
          },
          showKirtasiyeInList: true,
          searchRebuildState: 'exempt',
          cardRebuildState: 'neutral',
          baseRebuildCount: 4 + interactiveRebuildBump,
          appBarBadge: {
            state: 'rebuild',
            count: 4 + interactiveRebuildBump,
            prefix: 'Consumer',
          },
        };
      case 'selector-precision':
        return {
          budget: {
            frameMs: 8,
            statusLabel: 'Optimize (60 FPS)',
            subtitle: 'Selector<NotDeposu, int> sadece adet değişince çizer!',
            severity: 'optimized',
          },
          showKirtasiyeInList: true,
          searchRebuildState: 'exempt',
          cardRebuildState: 'neutral',
          baseRebuildCount: 0,
          appBarBadge: {
            state: 'exempt',
            count: interactiveRebuildBump,
            prefix: 'Selector',
          },
        };
      case 'boss-live-feed':
      default:
        return {
          budget: {
            frameMs: 9,
            statusLabel: 'Optimize (60 FPS)',
            subtitle: 'Durum Consumer & Selector ile optimize edildi!',
            severity: 'optimized',
          },
          showKirtasiyeInList: true,
          searchRebuildState: 'exempt',
          cardRebuildState: 'neutral',
          baseRebuildCount: Math.max(1, notifyCount) + interactiveRebuildBump,
          appBarBadge: {
            state: 'rebuild',
            count: Math.max(1, notifyCount) + interactiveRebuildBump,
            prefix: 'Consumer',
          },
        };
    }
  }, [mode, notifyCount, interactiveRebuildBump]);

  const renderedNotes = useMemo<NoteItem[]>(() => {
    if (notes && notes.length > 0) {
      return notes;
    }
    if (telemetry.showKirtasiyeInList) {
      return [RECOVERED_KIRTASIYE_NOTE, ...INITIAL_NOTES];
    }
    return INITIAL_NOTES;
  }, [notes, telemetry.showKirtasiyeInList]);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (mode === 'page-setstate-lag' || mode === 'scoped-const-fast') {
      setInteractiveRebuildBump((prev) => prev + 1);
    }
  };

  const handleTapCounter = () => {
    setMemoryTapCount((prev) => prev + 1);
    if (mode === 'counter-fixed') {
      setUiTapCount((prev) => prev + 1);
      setInteractiveRebuildBump((prev) => prev + 1);
    }
  };

  const handleFabClick = () => {
    if (mode === 'counter-broken' || mode === 'counter-fixed') {
      handleTapCounter();
      return;
    }
    setInteractiveRebuildBump((prev) => prev + 1);
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-[#1E293B] bg-[#131C31] p-5">
      {/* Card Title */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Icon icon="lucide:smartphone" className="h-5 w-5 text-[#10B981]" />
          <h2 className="text-base font-bold text-white tracking-tight">
            Canlı Simülatör (Telefon Önizleme)
          </h2>
        </div>
        <span className="rounded-md border border-[#1E293B] bg-[#0B1120]/70 px-2 py-0.5 text-[11px] font-mono text-slate-400">
          Notlarım.dart
        </span>
      </div>

      {/* 16ms Frame Budget Bar */}
      <div className="mt-4">
        <FrameBudgetBar {...telemetry.budget} />
      </div>

      {/* Realistic Light-Mode Phone Frame */}
      <div className="my-5 flex flex-1 items-center justify-center">
        <div className="w-[266px] sm:w-[278px] rounded-[38px] border-[3px] border-slate-300/85 bg-[#0F172A] p-[8px] shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
          <div className="relative flex h-[452px] flex-col overflow-hidden rounded-[30px] bg-[#F8FAFC] text-slate-900">
            {/* iOS Status Bar + Dynamic Island */}
            <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-bold text-slate-900">
              <span>14:00</span>
              <div className="h-[18px] w-[72px] rounded-full bg-black" />
              <div className="flex items-center gap-1 text-slate-800">
                <Icon icon="lucide:signal" className="h-3 w-3" />
                <Icon icon="lucide:wifi" className="h-3 w-3" />
                <Icon icon="lucide:battery-full" className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* AppBar: Notlarım */}
            <div className="flex items-center justify-between gap-1.5 px-3 pt-1.5 pb-2">
              <div className="flex min-w-0 items-baseline gap-1 whitespace-nowrap">
                <span className="text-[14.5px] font-extrabold tracking-tight text-slate-900">
                  Notlarım
                </span>
                <span className="text-[10.5px] font-semibold text-slate-500">
                  {renderedNotes.length} not
                </span>
              </div>

              {telemetry.appBarBadge ? (
                <div className="shrink-0">
                  <RebuildBox
                    inlineBadge
                    state={telemetry.appBarBadge.state}
                    count={telemetry.appBarBadge.count}
                    labelPrefix={telemetry.appBarBadge.prefix}
                  >
                    {null}
                  </RebuildBox>
                </div>
              ) : (
                <Icon icon="lucide:search" className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              )}
            </div>

            {/* Search Box inside Notlarım */}
            <div className="px-3 pb-2">
              <RebuildBox
                state={telemetry.searchRebuildState}
                count={
                  telemetry.searchRebuildState === 'exempt'
                    ? 0
                    : telemetry.baseRebuildCount
                }
                className="px-2.5 py-1.5"
              >
                <div className="flex items-center gap-1.5 pr-16">
                  <Icon
                    icon="lucide:search"
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                  />
                  <input
                    type="text"
                    aria-label="Notlarda ara"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Notlarda ara..."
                    className="w-full bg-transparent text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </RebuildBox>
            </div>

            {/* Task-Specific Diagnostic Banner Inside Phone */}
            {(mode === 'counter-broken' || mode === 'counter-fixed') && (
              <div className="mx-3 mb-2">
                <RebuildBox
                  state={mode === 'counter-fixed' ? 'rebuild' : 'neutral'}
                  count={mode === 'counter-fixed' ? uiTapCount : 0}
                  className="p-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-bold text-slate-900">
                        Dokunma: {uiTapCount}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        Bellek (_sayi): {memoryTapCount}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleTapCounter}
                      className="rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-slate-800 active:scale-95"
                    >
                      +1 Dokun
                    </button>
                  </div>
                </RebuildBox>
              </div>
            )}

            {mode === 'valuenotifier-envelope-bug' && (
              <div className="mx-3 mb-2 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[10px] font-medium text-amber-900">
                Bellek: <strong>4 öğe</strong> (Kırtasiye eklendi) · Ekran:{' '}
                <strong>3 not</strong> (Zarf referansı aynı!)
              </div>
            )}

            {mode === 'provider-wrong-ancestor' && (
              <div className="mx-3 mb-2 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[10px] font-medium text-amber-900">
                <strong>Kırtasiye</strong> kaydedildi fakat ortak ata eksikliği
                yüzünden liste ekranına yansımadı!
              </div>
            )}

            {/* InheritedWidget initState Error Screen vs Scrollable Note Cards */}
            {mode === 'inherited-initstate-error' ? (
              <div className="mx-3 my-1 flex-1 rounded-xl border-2 border-[#EF4444] bg-[#FEF2F2] p-3 text-[#991B1B]">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#DC2626]">
                  <Icon icon="lucide:circle-alert" className="h-4 w-4 shrink-0" />
                  <span>FlutterError (initState)</span>
                </div>
                <p className="mt-1.5 font-mono text-[9.5px] leading-relaxed">
                  dependOnInheritedWidgetOfExactType&lt;NotKapsami&gt;() was
                  called before _ListeGovdesiState.initState() completed.
                </p>
                <p className="mt-2 text-[10px] font-semibold text-[#B91C1C]">
                  Çözüm: Okumayı build() veya didChangeDependencies() içine taşıyın.
                </p>
              </div>
            ) : (
              <div className="flex-1 space-y-2 overflow-y-auto px-3 pb-14">
                {renderedNotes.map((note) => {
                  const cardState: RebuildVisualState =
                    telemetry.cardRebuildState === 'rebuild'
                      ? 'rebuild'
                      : telemetry.cardRebuildState === 'exempt'
                        ? 'exempt'
                        : 'neutral';

                  return (
                    <RebuildBox
                      key={note.id}
                      state={cardState}
                      count={
                        cardState === 'exempt' ? 0 : telemetry.baseRebuildCount
                      }
                      className="px-3 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.05)]"
                    >
                      <div className="flex items-start justify-between gap-2 pr-14">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate text-[12px] font-bold text-slate-900">
                              {note.baslik}
                            </h3>
                            {note.isRecoveredKirtasiye && (
                              <span className="rounded bg-[#10B981]/15 px-1.5 py-0.5 text-[8.5px] font-bold text-[#047857]">
                                Kurtarıldı
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-[10.5px] text-slate-500">
                            {note.icerik}
                          </p>
                        </div>
                      </div>
                    </RebuildBox>
                  );
                })}
              </div>
            )}

            {/* Floating Action Button (+) */}
            <button
              type="button"
              onClick={handleFabClick}
              title="Simülatör Etkileşimini Tetikle"
              className="absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#64748B] text-white shadow-md transition-transform hover:bg-[#475569] active:scale-95"
            >
              <Icon icon="lucide:plus" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Simulator Bottom Caption */}
      <p className="text-center text-xs leading-relaxed text-slate-400">
        {caption}
      </p>
    </div>
  );
}
