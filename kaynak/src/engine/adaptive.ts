/**
 * Uyarlanabilir öğrenme motoru — deterministik kurallar, AI gerektirmez.
 * Gelişimi tek bir puana indirgemez: her beceri için ayrı göstergeler üretir.
 */
import type { Attempt, State } from './store';
import type { Dim, ErrorType, Item } from '../content/types';
import { skills, allItems, lessons, notebook } from '../content';

export const DAY = 86_400_000;
export const INTERVALS = [1, 3, 7, 14, 30]; // gün — başlangıç planı 1-3-7-14, sonra uzun dönem

/** İpucu düzeyine göre bağımsızlık ağırlığı: ipucu ceza değil, ama bağımsız çözüm farklı bir bilgidir */
export const independenceWeight = (hint: number) => (hint === 0 ? 1 : hint <= 2 ? 0.7 : hint <= 4 ? 0.4 : 0.15);

export interface Indicator { value: number | null; n: number }
export type IndicatorKey = Dim | 'bagimsiz' | 'kalicilik' | 'ozguven';

const recentWeighted = (xs: number[]) => {
  // son denemeler daha ağır (yakın zamandaki öğrenmeyi yansıtsın)
  if (!xs.length) return null;
  let s = 0, w = 0;
  xs.slice(-8).forEach((x, i, arr) => { const wi = 0.6 + (0.4 * (i + 1)) / arr.length; s += x * wi; w += wi; });
  return s / w;
};

export function indicators(attempts: Attempt[], skill: string): Record<IndicatorKey, Indicator> {
  const a = attempts.filter((x) => x.skill === skill && !x.notLearned);
  const byDim = (d: Dim): Indicator => {
    const xs = a.filter((x) => x.dims.includes(d)).map((x) => (x.correct ? independenceWeight(x.hint) : 0));
    return { value: recentWeighted(xs), n: xs.length };
  };
  const indep = a.map((x) => (x.correct && x.hint === 0 ? 1 : 0));
  const rev = a.filter((x) => x.ctx === 'review').map((x) => (x.correct ? independenceWeight(x.hint) : 0));
  const conf = a.filter((x) => x.conf).map((x) => ((x.conf! - 1) / 2));
  // gerekçe: gerekçe alt soruları + gerekçe boyutlu sorular
  const reasonXs = a.filter((x) => x.reasonCorrect !== undefined).map((x) => (x.reasonCorrect ? 1 : 0));
  const g = byDim('gerekce');
  const gerekce: Indicator = reasonXs.length || g.n
    ? { value: recentWeighted([...(reasonXs as number[]), ...a.filter((x) => x.dims.includes('gerekce')).map((x) => (x.correct ? independenceWeight(x.hint) : 0))]), n: reasonXs.length + g.n }
    : { value: null, n: 0 };
  return {
    kavram: byDim('kavram'), gerekce, ilkAdim: byDim('ilkAdim'), islem: byDim('islem'),
    hataFark: byDim('hataFark'), transfer: byDim('transfer'), kontrol: byDim('kontrol'),
    bagimsiz: { value: recentWeighted(indep), n: indep.length },
    kalicilik: { value: recentWeighted(rev), n: rev.length },
    ozguven: { value: conf.length ? conf.reduce((p, c) => p + c, 0) / conf.length : null, n: conf.length },
  };
}

export type Mastery = 'baslanmadi' | 'basladi' | 'gelisiyor' | 'ustalasti';
export const masteryLabel: Record<Mastery, string> = { baslanmadi: 'Henüz başlanmadı', basladi: 'Keşfediliyor', gelisiyor: 'Gelişiyor', ustalasti: 'Sağlam' };

/** Tam öğrenme: yalnızca doğru oranı değil — bağımsız çözüm, açıklama ve transfer de gerekir */
export function mastery(attempts: Attempt[], skill: string): Mastery {
  const a = attempts.filter((x) => x.skill === skill && !x.notLearned);
  if (!a.length) return 'baslanmadi';
  const ind = indicators(attempts, skill);
  const ok = (k: IndicatorKey, th: number, n = 1) => ind[k].n >= n && (ind[k].value ?? 0) >= th;
  const coreOk = ok('bagimsiz', 0.65, 4) && (ok('islem', 0.7, 2) || ok('kavram', 0.7, 2));
  if (coreOk && ok('transfer', 0.6, 1) && (ok('gerekce', 0.6, 1) || ok('hataFark', 0.6, 1))) return 'ustalasti';
  const overall = a.filter((x) => x.correct).length / a.length;
  return overall >= 0.5 && a.length >= 3 ? 'gelisiyor' : 'basladi';
}

/** Öz değerlendirme ile nesnel performans arasındaki fark (pozitif = kendini olduğundan düşük değerlendiriyor) */
export function calibration(state: State, skill: string): { self: number | null; objective: number | null; gap: number | null } {
  const self = state.selfBySkill[skill] ?? null; // 1-5
  const ind = indicators(state.attempts, skill);
  const objVals = (['kavram', 'islem', 'bagimsiz', 'transfer'] as const).map((k) => ind[k].value).filter((v): v is number => v !== null);
  const objective = objVals.length ? objVals.reduce((a, b) => a + b, 0) / objVals.length : null;
  const selfN = self === null ? null : (self - 1) / 4;
  return { self: selfN, objective, gap: selfN !== null && objective !== null ? objective - selfN : null };
}

/** Güven kalibrasyonu: "eminim" dediği yanıtların doğruluk oranı vs "tahmin" dediklerininki */
export function confidenceCalibration(attempts: Attempt[]) {
  const grp = (c: 1 | 2 | 3) => { const xs = attempts.filter((a) => a.conf === c); return { n: xs.length, acc: xs.length ? xs.filter((x) => x.correct).length / xs.length : null }; };
  return { tahmin: grp(1), biraz: grp(2), emin: grp(3) };
}

// ---------- Rota ----------
/** Ön koşul sırasına göre (topolojik) beceri listesi */
export function topoSkills(): string[] {
  const out: string[] = []; const seen = new Set<string>();
  const visit = (id: string) => { if (seen.has(id)) return; seen.add(id); skills.find((s) => s.id === id)!.requires.forEach(visit); out.push(id); };
  skills.forEach((s) => visit(s.id));
  return out;
}

export function isUnlocked(state: State, skill: string): boolean {
  const s = skills.find((x) => x.id === skill)!;
  return s.requires.every((r) => {
    // Önceki sınıf ön koşulları dersin "hatırlama" bölümünde yoklanır; kilit oluşturmaz
    if (skills.find((x) => x.id === r)!.prerequisite) return true;
    const m = mastery(state.attempts, r);
    const diag = state.diagnosticResult?.[r];
    return m === 'ustalasti' || m === 'gelisiyor' || diag === 'guclu' || diag === 'gelisiyor';
  });
}

/** Kişisel öğrenme rotası: sağlam olmayan beceriler, ön koşul sırasıyla */
export function route(state: State): { skill: string; status: Mastery; unlocked: boolean; hasLesson: boolean }[] {
  return topoSkills().map((id) => {
    const diag = state.diagnosticResult?.[id];
    let st = mastery(state.attempts, id);
    if (st === 'baslanmadi' && diag === 'guclu') st = 'gelisiyor';
    return { skill: id, status: st, unlocked: isUnlocked(state, id), hasLesson: !!skills.find((s) => s.id === id)!.lessonId };
  });
}

/** Tanılama sonucunu beceri durumlarına çevir */
export function scoreDiagnostic(attempts: Attempt[]): Record<string, 'guclu' | 'gelisiyor' | 'baslanmadi'> {
  const res: Record<string, 'guclu' | 'gelisiyor' | 'baslanmadi'> = {};
  const bySkill = new Map<string, Attempt[]>();
  attempts.filter((a) => a.ctx === 'diag').forEach((a) => bySkill.set(a.skill, [...(bySkill.get(a.skill) ?? []), a]));
  bySkill.forEach((xs, sk) => {
    const learned = xs.filter((x) => !x.notLearned);
    if (!learned.length) { res[sk] = 'baslanmadi'; return; }
    const score = learned.reduce((s, x) => s + (x.correct ? independenceWeight(x.hint) * (x.reasonCorrect === false ? 0.6 : 1) : 0), 0) / xs.length;
    res[sk] = score >= 0.8 ? 'guclu' : score >= 0.35 ? 'gelisiyor' : 'baslanmadi';
  });
  return res;
}

// ---------- Aralıklı tekrar ----------
export function scheduleAfterLesson(state: State, skill: string, now = Date.now()) {
  if (!state.review[skill]) state.review[skill] = { stage: 0, due: now + INTERVALS[0] * DAY, history: [] };
}
/** Tekrar sonucu: başarılıysa aralığı uzat (çok rahatsa bir basamak atla), zorlandıysa kısalt */
export function scheduleAfterReview(state: State, skill: string, correctFrac: number, avgHint: number, now = Date.now()) {
  const r = state.review[skill] ?? { stage: 0, due: now, history: [] };
  let stage = r.stage;
  if (correctFrac >= 0.99 && avgHint === 0) stage = Math.min(stage + 2, INTERVALS.length - 1);
  else if (correctFrac >= 0.66) stage = Math.min(stage + 1, INTERVALS.length - 1);
  else stage = Math.max(0, stage - 1);
  const ok = correctFrac >= 0.66;
  state.review[skill] = { stage, due: now + INTERVALS[ok ? stage : 0] * DAY, history: [...r.history, { t: now, ok }] };
}
export function dueReviews(state: State, now = Date.now()) {
  return Object.entries(state.review).filter(([, r]) => r.due <= now).map(([skill]) => skill);
}
/** Tekrar için soru seç: o beceriden, en uzun süredir görülmemiş, mümkünse bağımsız/transfer türü */
export function pickReviewItems(state: State, skill: string, n = 3): Item[] {
  const hidden = new Set(state.adapt?.hidden ?? []);
  const pool = allItems().filter((i) => i.skill === skill && i.type !== 'firststep' && !hidden.has(i.id));
  const lastSeen = (id: string) => Math.max(0, ...state.attempts.filter((a) => a.itemId === id).map((a) => a.t));
  // Hata defterinden gelen ikiz sorular, henüz çözülmediyse öncelikli
  const twin = new Set(notebook.entries.flatMap((e) => e.twins.map((t) => t.id)));
  const pri = (id: string) => (twin.has(id) && lastSeen(id) === 0 ? 0 : 1);
  return pool.sort((a, b) => pri(a.id) - pri(b.id) || lastSeen(a.id) - lastSeen(b.id) || b.difficulty - a.difficulty).slice(0, n);
}

// ---------- Hata örüntüleri ----------
export function errorCounts(attempts: Attempt[], sinceMs = 0): Partial<Record<ErrorType, number>> {
  const c: Partial<Record<ErrorType, number>> = {};
  attempts.filter((a) => a.t >= sinceMs && a.errorType).forEach((a) => { c[a.errorType!] = (c[a.errorType!] ?? 0) + 1; });
  return c;
}
/** Tekrarlayan hata: son 10 denemede aynı türden ≥2 */
export function recurringErrors(attempts: Attempt[]): ErrorType[] {
  const recent = attempts.slice(-12);
  const c = errorCounts(recent);
  return (Object.entries(c) as [ErrorType, number][]).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([k]) => k);
}

/** Aynı beceride arka arkaya 2 yanlış → farklı bir anlatım öner */
export function shouldOfferAlternative(attempts: Attempt[], skill: string) {
  const xs = attempts.filter((a) => a.skill === skill && !a.notLearned).slice(-2);
  return xs.length === 2 && xs.every((x) => !x.correct);
}

/** Bağımsız bölümde uyarlanabilir zorluk: sonraki soru */
export function nextIndependent(pool: Item[], history: { id: string; correct: boolean; hint: number }[], opts: { hard?: boolean } = {}): Item | null {
  const done = new Set(history.map((h) => h.id));
  const last = history[history.length - 1];
  const diffOf = (id: string) => pool.find((p) => p.id === id)?.difficulty ?? 1;
  // Yeterli kanıt: son iki bağımsız doğru (zor modda ikisi de en zor seviyede) → gereksiz tekrar yok
  const lastTwo = history.slice(-2);
  const minD = opts.hard ? 3 : 2;
  if (lastTwo.length === 2 && lastTwo.every((h) => h.correct && h.hint === 0) && (opts.hard ? lastTwo.every((h) => diffOf(h.id) >= minD) : lastTwo.some((h) => diffOf(h.id) >= minD))) return null;
  let target = opts.hard ? 3 : 2;
  if (last) {
    const d = diffOf(last.id);
    target = last.correct && last.hint === 0 ? Math.min(3, d + 1) : last.correct ? d : Math.max(1, d - 1);
  }
  const remaining = pool.filter((p) => !done.has(p.id));
  if (!remaining.length) return null;
  return remaining.sort((a, b) => Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target))[0];
}

/** İlk adımı bağımsız bulma oranı → iskele (destek) seviyesi: 2 yüksek, 1 orta, 0 düşük */
export function firstStepSupport(attempts: Attempt[]): { rate: number | null; n: number; level: 0 | 1 | 2 } {
  const xs = attempts.filter((a) => a.dims.includes('ilkAdim') && !a.notLearned).slice(-8);
  if (xs.length < 3) return { rate: xs.length ? xs.filter((x) => x.correct && x.hint === 0).length / xs.length : null, n: xs.length, level: 2 };
  const rate = xs.filter((x) => x.correct && x.hint === 0).length / xs.length;
  return { rate, n: xs.length, level: rate >= 0.75 ? 0 : rate >= 0.45 ? 1 : 2 };
}

export const lessonForSkill = (skill: string) => lessons.find((l) => l.skill === skill);

/** Zayıf noktalar: hata defteri kayıtları (ağırlık 3) + uygulamadaki ilk denemede yanlışlar (ağırlık 1) */
export function weakPoints(state: State, top = 4) {
  const score: Record<string, { s: number; nb: number; app: number; errs: Partial<Record<ErrorType, number>> }> = {};
  const add = (skill: string, w: number, et?: ErrorType, nb = false) => {
    const x = (score[skill] ??= { s: 0, nb: 0, app: 0, errs: {} });
    x.s += w; if (nb) x.nb++; else x.app++;
    if (et) x.errs[et] = (x.errs[et] ?? 0) + 1;
  };
  notebook.entries.forEach((e) => { add(e.skill, 3, undefined, true); e.errorTypes.forEach((t) => { score[e.skill].errs[t] = (score[e.skill].errs[t] ?? 0) + 1; }); });
  const since = Date.now() - 30 * DAY;
  state.attempts.filter((a) => a.t >= since && !a.correct && !a.notLearned).forEach((a) => add(a.skill, 1, a.errorType));
  // Bu becerideki son 3 denemenin hepsi ipucusuz doğruysa skor yarıya iner (gelişme görünür olsun)
  Object.keys(score).forEach((sk) => {
    const last = state.attempts.filter((a) => a.skill === sk && !a.notLearned).slice(-3);
    if (last.length === 3 && last.every((a) => a.correct && a.hint === 0)) score[sk].s /= 2;
  });
  return Object.entries(score).sort((a, b) => b[1].s - a[1].s).slice(0, top).map(([skill, v]) => ({ skill, ...v }));
}
