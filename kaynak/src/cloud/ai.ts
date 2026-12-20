import type { NotebookEntry, ErrorType, InputItem, MCItem, Item } from '../content/types';
import { skills, skillById } from '../content';
import { parse, nfEq } from '../math/radical';
import { checkAlg } from '../math/algebra';

const ERRS: ErrorType[] = ['kavramsal', 'kuralYanlis', 'baslangic', 'islem', 'isaret', 'okuma', 'eksik', 'kontrolYok', 'yanlisGerekce'];

/** Yapay zekâ metnini güvenli hâle getirir: $…$ dışındaki HTML kaçışlanır, **kalın** işaretleri <b> olur. */
export function safeAi(s: unknown): string {
  const t = typeof s === 'string' ? s : '';
  return t.split(/(\$[^$]+\$)/g).map((part) => (part.startsWith('$') && part.endsWith('$') && part.length > 1
    ? part
    : part.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'))).join('');
}

/** Bir ikiz sorunun cevabını uygulamanın kendi matematik motoruyla bağımsız olarak doğrular. */
export function verifyTwin(t: any): boolean {
  try {
    if (!t || typeof t.prompt !== 'string' || t.prompt.length < 8) return false;
    if (t.answerKind === 'mc') {
      const o = Array.isArray(t.options) ? t.options.map((x: any) => String(x ?? '').trim()) : [];
      return o.length >= 3 && o.length <= 5 && o.every(Boolean) && new Set(o).size === o.length && Number.isInteger(t.correct) && t.correct >= 0 && t.correct < o.length;
    }
    if (typeof t.answer !== 'string' || !t.answer.trim()) return false;
    if (t.answerKind === 'alg') { const r = checkAlg(t.answer, t.answer); return r.ok; }
    const ans = parse(t.answer);
    const qc = Array.isArray(t.qc) ? t.qc : [];
    if (!qc.length) return false;
    let matches = false;
    for (const c of qc) {
      if (!nfEq(parse(String(c.expr)), parse(String(c.equals)))) return false; // kontrol ifadesi kendi içinde tutarsız
      if (nfEq(parse(String(c.equals)), ans)) matches = true;
    }
    return matches;
  } catch { return false; }
}

const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());

/** Sunucudan gelen çözümü hata defteri kaydına dönüştürür; doğrulanamayan ikiz soruları atar. */
export function resultToEntry(submissionId: string, source: string, r: any): { entry: NotebookEntry; dropped: number } | null {
  if (!r || r.readable === false) return null;
  const id = 'ai-' + submissionId.slice(0, 8);
  const skill = typeof r.skill === 'string' && skills.some((s) => s.id === r.skill) ? r.skill : skills[0].id;
  const raw = Array.isArray(r.twins) ? r.twins : [];
  const ok = raw.filter(verifyTwin);
  const twins: Item[] = ok.map((t: any, i: number) => {
    const hints = (Array.isArray(t.hints) ? t.hints : []).map(safeAi).filter(Boolean).slice(0, 4);
    while (hints.length < 2) hints.push(hints.length ? 'Soruda verilenleri ve isteneni ayrı ayrı yaz; aralarındaki köprü hangi kural?' : 'Bu soru, defterdeki ana soruyla aynı mantıkta. Akılda kalacak fikri hatırla.');
    if (t.answerKind === 'mc') return {
      id: `${id}-t${i + 1}`, type: 'mc', skill, dims: ['transfer', 'kavram'], difficulty: 2, prompt: safeAi(t.prompt), hints,
      solution: safeAi(t.solution || 'Ana sorudaki çözümü izle.'),
      options: t.options.map((x: any, k: number) => ({ id: 'abcde'[k], text: safeAi(String(x)), ...(k === t.correct ? { correct: true } : {}) })),
    } as MCItem;
    return {
      id: `${id}-t${i + 1}`, type: 'input', skill, dims: ['transfer', 'islem'], difficulty: 2,
      prompt: safeAi(t.prompt), hints, solution: safeAi(t.solution || 'Çözüm adımları için ana sorudaki çözümü izle.'),
      answer: String(t.answer).trim(), answerKind: t.answerKind === 'alg' ? 'alg' : 'num', qc: t.answerKind === 'alg' ? undefined : t.qc,
    } as InputItem;
  });
  const entry: NotebookEntry = {
    id, date: today(), source: safeAi(source || 'Gönderilen soru'), skill,
    errorTypes: (Array.isArray(r.errorTypes) ? r.errorTypes : []).filter((e: any) => ERRS.includes(e)).slice(0, 2),
    summary: safeAi(r.question_summary), whatHappened: safeAi(r.whatHappened), keyIdea: safeAi(r.keyIdea),
    steps: (Array.isArray(r.steps) ? r.steps : []).map((s: any) => ({ do: safeAi(s?.do), why: safeAi(s?.why) })).filter((s: any) => s.do),
    answer: safeAi(r.answer), twins, origin: 'ai', confidence: ['high', 'medium', 'low'].includes(r.confidence) ? r.confidence : 'medium',
  };
  if (!entry.errorTypes.length) entry.errorTypes = ['kavramsal'];
  return { entry, dropped: raw.length - ok.length };
}

export const skillListForAi = () => skills.map((s) => ({ id: s.id, title: `${skillById(s.id).title}` }));

/** Fotoğrafı telefonda küçültür (en uzun kenar 1600 px, JPEG): hem yükleme hem yapay zekâ maliyeti düşer. */
export async function compressImage(file: File, max = 1600): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Fotoğraf işlenemedi'))), 'image/jpeg', 0.85));
  } finally { URL.revokeObjectURL(url); }
}
