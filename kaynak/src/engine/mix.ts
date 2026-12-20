import type { Item, SubjectId } from '../content/types';
import { allItems, skills, subjectOf, subjects } from '../content';
import type { State } from './store';
import { mastery, isUnlocked, dueReviews, pickReviewItems, weakPoints } from './adaptive';

const lastSeenMap = (state: State) => { const m = new Map<string, number>(); state.attempts.forEach((a) => m.set(a.itemId, Math.max(m.get(a.itemId) ?? 0, a.t))); return m; };

/**
 * Günün karışığı: tekrarı gelenler + zayıf noktalar + yeni konulardan, dersler ve soru türleri birbirini izlemeyecek şekilde karışık.
 * Araya serpiştirilmiş (interleaved) çalışma, tek konuyu blok hâlinde çalışmaktan daha kalıcıdır.
 */
export function pickMix(state: State, n = 8, only?: SubjectId): Item[] {
  const seen = lastSeenMap(state);
  const hidden = new Set(state.adapt?.hidden ?? []);
  const bore = state.adapt?.typeBore ?? {};
  const all = allItems().filter((i) => i.type !== 'firststep' && !hidden.has(i.id) && (!only || subjectOf(i.skill) === only));
  const out: Item[] = []; const used = new Set<string>();
  const push = (it?: Item) => { if (it && !used.has(it.id)) { out.push(it); used.add(it.id); } };
  dueReviews(state).filter((s) => !only || subjectOf(s) === only).slice(0, 3).forEach((s) => push(pickReviewItems(state, s, 1)[0]));
  weakPoints(state, 3).filter((w) => !only || subjectOf(w.skill) === only).slice(0, 2).forEach((w) => push(all.filter((i) => i.skill === w.skill && !used.has(i.id)).sort((a, b) => (seen.get(a.id) ?? 0) - (seen.get(b.id) ?? 0))[0]));
  // Yeni/ilerleyen konular: her dersten sırayla
  const order: SubjectId[] = only ? [only] : subjects.map((s) => s.id);
  const bySubj = new Map<SubjectId, Item[]>();
  for (const sid of order) {
    const cand = skills.filter((s) => subjectOf(s.id) === sid && isUnlocked(state, s.id) && mastery(state.attempts, s.id) !== 'ustalasti');
    const pool: Item[] = [];
    for (const sk of cand) {
      const m = mastery(state.attempts, sk.id);
      const want = Math.max(1, Math.min(3, (m === 'baslanmadi' ? 1 : m === 'basladi' ? 2 : 3) + (state.adapt?.skill?.[sk.id] ?? 0)));
      pool.push(...all.filter((i) => i.skill === sk.id && !used.has(i.id) && Math.abs(i.difficulty - want) <= 1));
    }
    pool.sort((a, b) => ((bore[a.type] ?? 0) - (bore[b.type] ?? 0)) * 1e13 + ((seen.get(a.id) ?? 0) - (seen.get(b.id) ?? 0)) || Math.random() - 0.5);
    bySubj.set(sid, pool);
  }
  let k = 0, guard = 0;
  while (out.length < n && guard++ < 200) { const sid = order[k++ % order.length]; push(bySubj.get(sid)?.shift()); }
  // Aynı ders ya da aynı soru türü arka arkaya gelmesin
  const res: Item[] = [];
  const rest = [...out];
  while (rest.length) {
    const prev = res[res.length - 1];
    let idx = rest.findIndex((i) => !prev || (subjectOf(i.skill) !== subjectOf(prev.skill) && i.type !== prev.type));
    if (idx < 0) idx = rest.findIndex((i) => !prev || subjectOf(i.skill) !== subjectOf(prev.skill));
    if (idx < 0) idx = 0;
    res.push(rest.splice(idx, 1)[0]);
  }
  return res.slice(0, n);
}

/** Mini LGS denemesi: gerçek sınavın ders ağırlıklarıyla (20-20-20-10-10-10 → 4-4-4-2-2-2) */
export const DENEME_PLAN: Record<SubjectId, number> = { turkce: 4, mat: 4, fen: 4, inkilap: 2, din: 2, ingilizce: 2 };
export function pickDeneme(state: State): Item[] {
  const seen = lastSeenMap(state);
  const out: Item[] = [];
  for (const s of subjects) {
    const pool = allItems().filter((i) => subjectOf(i.skill) === s.id && i.type !== 'firststep' && i.type !== 'detective' && i.difficulty >= 2)
      .sort((a, b) => (seen.get(a.id) ?? 0) - (seen.get(b.id) ?? 0) || b.difficulty - a.difficulty || Math.random() - 0.5);
    out.push(...pool.slice(0, DENEME_PLAN[s.id]));
  }
  return out;
}

/** Bir dersin keşif turu: her beceriden en kolay bir soru (en fazla 12) */
export function pickSubjectDiag(sid: SubjectId): Item[] {
  const all = allItems();
  return skills.filter((s) => subjectOf(s.id) === sid && !s.prerequisite).map((s) => all.filter((i) => i.skill === s.id && i.type !== 'firststep' && i.type !== 'detective').sort((a, b) => a.difficulty - b.difficulty)[0]).filter(Boolean).slice(0, 12) as Item[];
}

/** Bir dersteki ilerleme: sağlam ve gelişen beceri sayıları */
export function subjectProgress(state: State, sid: SubjectId) {
  const sk = skills.filter((s) => subjectOf(s.id) === sid);
  let done = 0, prog = 0;
  for (const s of sk) { const m = mastery(state.attempts, s.id); const d = state.diagnosticResult?.[s.id]; if (m === 'ustalasti') done++; else if (m === 'gelisiyor' || d === 'guclu') prog++; }
  return { total: sk.length, done, prog };
}
