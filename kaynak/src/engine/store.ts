import type { Dim, ErrorType, Theme, NotebookEntry } from '../content/types';

export type Ctx = 'diag' | 'lesson' | 'firststep' | 'detective' | 'review' | 'lgs' | 'story' | 'micro' | 'notebook' | 'mix' | 'deneme';

export interface Attempt {
  t: number;
  itemId: string;
  skill: string;
  dims: Dim[];
  correct: boolean;
  /** 0 = ipucusuz; 1–4 ipucu seviyesi; 5 = tam çözüm görüldü */
  hint: number;
  conf: 1 | 2 | 3 | null; // 1 tahmin, 2 biraz emin, 3 emin
  errorType?: ErrorType;
  notLearned?: boolean;   // "Bunu henüz öğrenmedim"
  reasonCorrect?: boolean; // gerekçe alt sorusu
  ctx: Ctx;
  simplestMissing?: boolean;
}

export type FeedbackKind = 'zor' | 'kolay' | 'sikici' | 'anlamadim' | 'hata' | 'fikir' | 'begendim' | 'diger';
export interface FeedbackCtx { screen?: string; itemId?: string; skill?: string; lessonId?: string; itemType?: string; subject?: string; prompt?: string }
export interface FeedbackLocal { id: string; t: number; kind: FeedbackKind; text: string; context: FeedbackCtx; shareParents: boolean; synced: boolean; status?: string; response?: string }
/** Geri bildirimle anında değişen kişisel ayarlar: beceri bazında zorluk kaydırması (-2…+2), sıkıcı bulunan soru türleri, hata bildirilen sorular */
export interface Adapt { skill: Record<string, number>; typeBore: Record<string, number>; hidden: string[] }

export interface Note { id: string; t: number; text: string; skill?: string; shared: boolean }
export interface Reflection { t: number; lessonId: string; understood: string; confusing: string; firstMove: string; check: string; selfRating: number /* 1-5 */; shared: boolean }

export interface Settings {
  appName: string;
  theme: 'light' | 'dark' | 'auto';
  reduceMotion: boolean;
  fontScale: number;
  storyTheme: Theme;
  shareReflections: boolean; // öz değerlendirme metinleri ebeveynle paylaşılsın mı (varsayılan: hayır)
  ttsRate: number;           // sesli okuma hızı
  autoRead: boolean;         // sorular açılınca otomatik sesli oku
}

export interface State {
  version: 1;
  createdAt: number;
  selfRating0: number;        // başlangıç öz değerlendirmesi (10 üzerinden)
  diagnosticDone: boolean;
  diagnosticResult?: Record<string, 'guclu' | 'gelisiyor' | 'baslanmadi'>;
  attempts: Attempt[];
  lessonProgress: Record<string, { step: number; done: boolean; altUsed: string[] }>;
  review: Record<string, { stage: number; due: number; history: { t: number; ok: boolean }[] }>;
  notes: Note[];
  reflections: Reflection[];
  selfBySkill: Record<string, number>; // öğrencinin her beceri için öz değerlendirmesi (1-5)
  notebookSeen: string[];           // tekrar planına eklenmiş hata defteri kayıtları
  lastLesson?: { id: string; t: number }; // en son açılan ders (açılışta 'kaldığın yerden devam')
  aiNotebook: NotebookEntry[];       // uygulamadan gönderilen fotoğraflardan yapay zekâ ile üretilen hata defteri kayıtları
  updatedAt: number;                // senkronizasyon için son değişiklik zamanı
  subjectDiag: string[];            // keşif turu yapılan dersler
  feedback: FeedbackLocal[];        // Ela'nın geri bildirimleri (cihazda + gönderildiyse sunucuda)
  adapt: Adapt;                     // geri bildirimlere göre kişisel ayarlar
  matchWins: number;                // eşleştirme oyununda tamamlanan turlar (yalnızca kendine; karşılaştırma yok)
  settings: Settings;
}

const KEY = 'ela-matematik-atolyesi-v1';

export const defaultState = (): State => ({
  version: 1, createdAt: Date.now(), selfRating0: 5, diagnosticDone: false,
  attempts: [], lessonProgress: {}, review: {}, notes: [], reflections: [], selfBySkill: {}, notebookSeen: [], aiNotebook: [], updatedAt: 0, subjectDiag: [], matchWins: 0, feedback: [], adapt: { skill: {}, typeBore: {}, hidden: [] },
  settings: { appName: "Ela'nın Matematik Atölyesi", theme: 'auto', reduceMotion: false, fontScale: 1, storyTheme: 'notr', shareReflections: false, ttsRate: 1, autoRead: false },
});

/** Tarayıcı depolaması: bazı bağlamlarda erişilemeyebilir; her zaman try/catch. */
export function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return normalize(JSON.parse(raw));
  } catch { return defaultState(); }
}
export function save(s: State): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}
export function storageAvailable(): boolean {
  try { localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); return true; } catch { return false; }
}

/** Sunucudan gelen ya da yedekten yüklenen durumu eksik alanlarla tamamlar */
export function normalize(s: any): State {
  const d = defaultState();
  return { ...d, ...s, settings: { ...d.settings, ...(s?.settings ?? {}) }, aiNotebook: s?.aiNotebook ?? [], notebookSeen: s?.notebookSeen ?? [], updatedAt: s?.updatedAt ?? 0, subjectDiag: s?.subjectDiag ?? (s?.diagnosticDone ? ['mat'] : []), matchWins: s?.matchWins ?? 0, feedback: s?.feedback ?? [], adapt: { skill: {}, typeBore: {}, hidden: [], ...(s?.adapt ?? {}) } };
}

const uniq = <T,>(xs: T[], key: (x: T) => string) => { const m = new Map<string, T>(); xs.forEach((x) => { if (!m.has(key(x))) m.set(key(x), x); }); return [...m.values()]; };

/** İki cihazın ilerlemesini birleştirir: hiçbir deneme, not ya da hata defteri kaydı kaybolmaz. */
export function mergeStates(localIn: State, remoteIn: State): State {
  const local = normalize(localIn), remote = normalize(remoteIn);
  const base = remote.updatedAt > local.updatedAt ? remote : local;
  const other = base === remote ? local : remote;
  const out: State = structuredClone(base);
  out.attempts = uniq([...base.attempts, ...other.attempts], (a) => `${a.t}|${a.itemId}`).sort((a, b) => a.t - b.t);
  out.notes = uniq([...base.notes, ...other.notes], (n) => n.id);
  out.reflections = uniq([...base.reflections, ...other.reflections], (r) => `${r.t}|${r.lessonId}`);
  out.aiNotebook = uniq([...base.aiNotebook, ...other.aiNotebook], (e) => e.id);
  out.notebookSeen = [...new Set([...base.notebookSeen, ...other.notebookSeen])];
  out.subjectDiag = [...new Set([...base.subjectDiag, ...other.subjectDiag])];
  out.matchWins = Math.max(base.matchWins, other.matchWins);
  out.feedback = uniq([...base.feedback, ...other.feedback], (f) => f.id).sort((a, b) => a.t - b.t);
  out.adapt = { skill: { ...other.adapt.skill, ...base.adapt.skill }, typeBore: { ...other.adapt.typeBore, ...base.adapt.typeBore }, hidden: [...new Set([...base.adapt.hidden, ...other.adapt.hidden])] };
  out.diagnosticResult = { ...(other.diagnosticResult ?? {}), ...(base.diagnosticResult ?? {}) };
  for (const [k, r] of Object.entries(other.review)) { const b = out.review[k]; if (!b || r.history.length > b.history.length) out.review[k] = r; }
  for (const [k, p] of Object.entries(other.lessonProgress)) { const b = out.lessonProgress[k]; if (!b || (p.done && !b.done) || (!b.done && p.step > b.step)) out.lessonProgress[k] = p; }
  out.diagnosticDone = local.diagnosticDone || remote.diagnosticDone;
  out.createdAt = Math.min(local.createdAt, remote.createdAt);
  out.updatedAt = Math.max(local.updatedAt, remote.updatedAt);
  return out;
}

/** Sunucuya gidecek kopya: Ela'nın paylaşmadığı notlar ve değerlendirmeler cihazda kalır. */
export function shareableCopy(s: State): State {
  return { ...s, notes: s.notes.filter((n) => n.shared), reflections: s.reflections.filter((r) => r.shared || s.settings.shareReflections) };
}

export const isEmptyState = (s: State) => !s.attempts.length && !s.diagnosticDone && !Object.keys(s.lessonProgress).length;
