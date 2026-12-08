import type {
  AnswerPayload,
  JoinPayload,
  NotePayload,
  OptionId,
} from '../types/game';
import { QUESTIONS } from '../data/questions';

export interface BotIdentity {
  playerId: string;
  nickname: string;
  skillAccuracy: number;
  noteContent: string;
}

const BOT_ROSTER: ReadonlyArray<{ name: string; note: string; skill: number }> = [
  { name: 'Yaşar Can', note: 'Selector ile 60 FPS', skill: 0.94 },
  { name: 'Tamer', note: 'En yakın ortak ata', skill: 0.92 },
  { name: 'Faruk', note: 'Değiştir ve haber ver', skill: 0.91 },
  { name: 'Asude', note: 'List.unmodifiable ile güvenli erişim', skill: 0.9 },
  { name: 'Muayad', note: 'flutter test ile emülatörsüz doğrulama', skill: 0.89 },
  { name: 'Zeynep', note: 'const widget çizimden muaftır', skill: 0.86 },
  { name: 'Emre', note: 'ValueNotifier yeni liste referansı ister', skill: 0.85 },
  { name: 'Kerem', note: 'Consumer sadece kendi köşesini çizer', skill: 0.84 },
  { name: 'Buse', note: 'onPressed içinde context.read kullanılır', skill: 0.83 },
  { name: 'Can', note: '16ms bütçesi korundu!', skill: 0.83 },
  { name: 'Deniz', note: 'InheritedWidget build içinde okunur', skill: 0.82 },
  { name: 'Elif', note: 'MultiProvider sırası yukarıdan aşağıdır', skill: 0.81 },
  { name: 'Oğuz', note: 'Optik forma notifyListeners ile kodla', skill: 0.8 },
  { name: 'Selin', note: 'Arama durumu küçük widget içinde', skill: 0.8 },
  { name: 'Ahmet', note: 'Zarf tuzağı spread operatörüyle çözüldü', skill: 0.79 },
  { name: 'Burak', note: 'NotDeposu MaterialApp üstünde!', skill: 0.78 },
  { name: 'Merve', note: 'Kırtasiye notu başarıyla kurtarıldı', skill: 0.78 },
  { name: 'Arda', note: 'Sadece ihtiyacın olanı dinle', skill: 0.77 },
  { name: 'Ece', note: 'Hesaplanan adet getter ile sıfır hata', skill: 0.77 },
  { name: 'Melis', note: 'Giriş holü duyuru panosu aktif', skill: 0.76 },
  { name: 'Yiğit', note: '9 ms akıcı arayüz!', skill: 0.75 },
  { name: 'Berkay', note: 'Tahtanın tamamını silmek yok', skill: 0.75 },
  { name: 'İrem', note: 'ValueListenableBuilder devrede', skill: 0.74 },
  { name: 'Kaan', note: 'ChangeNotifier birim testi geçti', skill: 0.73 },
  { name: 'Umut', note: 'Sekreterliğe read ile dilekçe', skill: 0.73 },
  { name: 'Gizem', note: 'Rebuild X-Ray yeşile döndü', skill: 0.72 },
  { name: 'Onur', note: 'didChangeDependencies güvenli abonelik', skill: 0.71 },
  { name: 'Taha', note: 'Ayarlar sağlayıcısı en üstte', skill: 0.7 },
  { name: 'Deren', note: 'Ekran = build(durum) formülü', skill: 0.7 },
  { name: 'Mert', note: '60 FPS State Kurtarma tamamlandı', skill: 0.69 },
];

export const CLASSROOM_BOTS: readonly BotIdentity[] = BOT_ROSTER.map(
  (entry, idx) => ({
    playerId: `bot-mp10-${String(idx + 1).padStart(2, '0')}`,
    nickname: entry.name,
    skillAccuracy: entry.skill,
    noteContent: entry.note,
  }),
);

const ALL_OPTIONS: readonly OptionId[] = ['A', 'B', 'C', 'D'];

export interface BotSimulatorCallbacks {
  onBotJoin: (payload: JoinPayload) => void;
  onBotAnswer: (payload: AnswerPayload) => void;
  onBotNote: (payload: NotePayload) => void;
  isTimerPaused: () => boolean;
}

export class ClassroomBotSimulator {
  private readonly callbacks: BotSimulatorCallbacks;
  private activeTimers: number[] = [];
  private active = false;
  private lastScheduledQuestion = -1;
  private bossNotesStreamed = false;

  constructor(callbacks: BotSimulatorCallbacks) {
    this.callbacks = callbacks;
  }

  public isActive(): boolean {
    return this.active;
  }

  /**
   * Joins 30 virtual students with smooth staggered timing so the lobby grid animates cleanly.
   */
  public spawnClassroomBots(onAllJoined?: () => void): void {
    this.active = true;
    const baseTs = Date.now();

    CLASSROOM_BOTS.forEach((bot, idx) => {
      const delay = idx * 38;
      const timerId = window.setTimeout(() => {
        this.callbacks.onBotJoin({
          playerId: bot.playerId,
          nickname: bot.nickname,
          ts: baseTs + idx,
          isBot: true,
        });
        if (idx === CLASSROOM_BOTS.length - 1) {
          onAllJoined?.();
        }
      }, delay);
      this.activeTimers.push(timerId);
    });
  }

  /**
   * Schedules realistic staggered bot answers for the active question (0..6).
   */
  public scheduleAnswersForQuestion(questionIndex: number): void {
    if (!this.active) return;
    if (this.lastScheduledQuestion === questionIndex) return;
    const task = QUESTIONS[questionIndex];
    if (!task || task.isBossFinale) return;

    this.clearPendingQuestionTimers();
    this.lastScheduledQuestion = questionIndex;

    const wrongOptions = ALL_OPTIONS.filter(
      (opt) => opt !== task.correctOptionId,
    );

    CLASSROOM_BOTS.forEach((bot, idx) => {
      const willAnswerCorrect = Math.random() < bot.skillAccuracy;
      const chosenOption: OptionId = willAnswerCorrect
        ? task.correctOptionId
        : wrongOptions[Math.floor(Math.random() * wrongOptions.length)];

      // Spread response times naturally between 1.4s and 16.8s; keep last 2 bots late so presenter retains manual control
      const minDelay = idx >= CLASSROOM_BOTS.length - 2 ? 15800 : 1400;
      const maxDelay = idx >= CLASSROOM_BOTS.length - 2 ? 18200 : 13200;
      const targetElapsedMs = Math.round(
        minDelay + Math.random() * (maxDelay - minDelay),
      );

      this.schedulePauseAwareAction(targetElapsedMs, (effectiveElapsedMs) => {
        if (this.lastScheduledQuestion !== questionIndex) return;
        this.callbacks.onBotAnswer({
          playerId: bot.playerId,
          nickname: bot.nickname,
          questionIndex,
          optionId: chosenOption,
          elapsedMs: effectiveElapsedMs,
        });
      });
    });
  }

  /**
   * Streams live notes from bots during the Boss Finale (`NotDeposu.ekle()`).
   */
  public triggerBossFinaleNotes(): void {
    if (!this.active || this.bossNotesStreamed) return;
    this.bossNotesStreamed = true;

    // Stream 30 notes smoothly over ~5.5 seconds (starting with Yaşar Can, Tamer, Faruk matching Mockup 0!)
    const orderedForFeed = [...CLASSROOM_BOTS];
    orderedForFeed.forEach((bot, idx) => {
      const delayMs = 280 + idx * 175;
      const timerId = window.setTimeout(() => {
        this.callbacks.onBotNote({
          playerId: bot.playerId,
          nickname: bot.nickname,
          baslik: bot.nickname,
          icerik: bot.noteContent,
          ts: Date.now(),
        });
      }, delayMs);
      this.activeTimers.push(timerId);
    });
  }

  public reset(): void {
    this.active = false;
    this.lastScheduledQuestion = -1;
    this.bossNotesStreamed = false;
    this.clearAllTimers();
  }

  public destroy(): void {
    this.reset();
  }

  private schedulePauseAwareAction(
    targetMs: number,
    callback: (elapsedMs: number) => void,
  ): void {
    let accumulatedMs = 0;
    const stepMs = 250;

    const intervalId = window.setInterval(() => {
      if (this.callbacks.isTimerPaused()) {
        return;
      }
      accumulatedMs += stepMs;
      if (accumulatedMs >= targetMs) {
        window.clearInterval(intervalId);
        callback(accumulatedMs);
      }
    }, stepMs);

    this.activeTimers.push(intervalId);
  }

  private clearPendingQuestionTimers(): void {
    this.clearAllTimers();
  }

  private clearAllTimers(): void {
    for (const id of this.activeTimers) {
      window.clearTimeout(id);
      window.clearInterval(id);
    }
    this.activeTimers = [];
  }
}
