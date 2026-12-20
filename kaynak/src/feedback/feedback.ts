import type { FeedbackCtx, FeedbackKind, FeedbackLocal, State } from '../engine/store';
import { sb } from '../cloud/client';

export const KINDS: { k: FeedbackKind; label: string; icon: string; hint: string }[] = [
  { k: 'zor', label: 'Zor geldi', icon: '😣', hint: 'Bu konudaki soruları biraz kolaylaştırır, daha çok ipucu ve anlatım önerir.' },
  { k: 'kolay', label: 'Çok kolay', icon: '😎', hint: 'Bu konuda daha zor sorulara geçer.' },
  { k: 'anlamadim', label: 'Anlamadım', icon: '🤔', hint: 'Sana farklı bir anlatım önerir.' },
  { k: 'sikici', label: 'Sıkıcı', icon: '😴', hint: 'Bu tür sorular daha seyrek gelir, araya daha çok farklı etkinlik girer.' },
  { k: 'hata', label: 'Burada hata var', icon: '⚠️', hint: 'Soru kontrol edilene kadar karışık turlarda sana gelmez.' },
  { k: 'fikir', label: 'Fikrim var', icon: '💡', hint: 'Önerin bir sonraki güncellemede değerlendirilir.' },
  { k: 'begendim', label: 'Beğendim', icon: '💚', hint: 'Bu tür etkinliklerden daha çok yapılır.' },
];
export const kindLabel = (k: FeedbackKind) => KINDS.find((x) => x.k === k)?.label ?? 'Diğer';
export const kindIcon = (k: FeedbackKind) => KINDS.find((x) => x.k === k)?.icon ?? '💬';

/** Şu an ekranda ne var? Geri bildirim bu bağlamla birlikte kaydedilir (hangi soru, hangi ders). */
export const currentCtx: FeedbackCtx = {};
export function setCtx(c: Partial<FeedbackCtx>) { Object.assign(currentCtx, c); }
export function clearItemCtx() { delete currentCtx.itemId; delete currentCtx.itemType; delete currentCtx.prompt; }

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** Geri bildirimi cihazdaki ayarlara anında uygular (uygulama Ela'ya göre hemen değişir). */
export function applyLocal(s: State, kind: FeedbackKind, ctx: FeedbackCtx) {
  const sk = ctx.skill;
  if (sk && (kind === 'zor' || kind === 'anlamadim')) s.adapt.skill[sk] = clamp((s.adapt.skill[sk] ?? 0) - 1, -2, 2);
  if (sk && kind === 'kolay') s.adapt.skill[sk] = clamp((s.adapt.skill[sk] ?? 0) + 1, -2, 2);
  if (ctx.itemType && kind === 'sikici') s.adapt.typeBore[ctx.itemType] = clamp((s.adapt.typeBore[ctx.itemType] ?? 0) + 1, 0, 3);
  if (ctx.itemType && kind === 'begendim') s.adapt.typeBore[ctx.itemType] = clamp((s.adapt.typeBore[ctx.itemType] ?? 0) - 1, -2, 3);
  if (ctx.itemId && kind === 'hata' && !s.adapt.hidden.includes(ctx.itemId)) s.adapt.hidden.push(ctx.itemId);
  if (sk && (kind === 'zor' || kind === 'anlamadim')) { const r = s.review[sk]; s.review[sk] = r ? { ...r, due: Math.min(r.due, Date.now() + 86400000) } : { stage: 0, due: Date.now() + 86400000, history: [] }; }
}

export function newFeedback(kind: FeedbackKind, text: string, ctx: FeedbackCtx, shareParents: boolean): FeedbackLocal {
  return { id: (crypto as any).randomUUID?.() ?? String(Date.now()) + Math.random().toString(16).slice(2), t: Date.now(), kind, text: text.trim(), context: { ...ctx }, shareParents, synced: false };
}

/** Gönderilmemiş geri bildirimleri sunucuya yollar; başarılı olanların kimliklerini döndürür. */
export async function syncFeedback(list: FeedbackLocal[], familyId: string, studentId: string): Promise<string[]> {
  if (!sb) return [];
  const pending = list.filter((f) => !f.synced);
  if (!pending.length) return [];
  const rows = pending.map((f) => ({ id: f.id, family_id: familyId, student_id: studentId, kind: f.kind, text: f.text || null, context: f.context, share_parents: f.shareParents, created_at: new Date(f.t).toISOString() }));
  const { error } = await sb.from('feedback').upsert(rows, { onConflict: 'id', ignoreDuplicates: true });
  return error ? [] : pending.map((f) => f.id);
}

/** Sunucudaki durum ve cevapları (ör. 'Düzelttik') çeker. */
export async function fetchResponses(): Promise<{ id: string; status: string; response: string | null }[]> {
  if (!sb) return [];
  const { data } = await sb.from('feedback').select('id, status, response').order('created_at', { ascending: false }).limit(100);
  return (data ?? []) as any;
}
