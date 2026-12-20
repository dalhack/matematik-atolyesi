import { describe, it, expect } from 'vitest';
import { verifyTwin, safeAi, resultToEntry } from './ai';
import { mergeStates, shareableCopy, defaultState } from '../engine/store';

describe('yapay zekâ ikiz soru doğrulaması', () => {
  it('doğru qc kabul edilir', () => { expect(verifyTwin({ prompt: '√48 sayısını sadeleştir.', answer: '4√3', qc: [{ expr: '√48', equals: '4√3' }] })).toBe(true); });
  it('yanlış cevap reddedilir', () => { expect(verifyTwin({ prompt: '√48 sayısını sadeleştir.', answer: '3√4', qc: [{ expr: '√48', equals: '4√3' }] })).toBe(false); });
  it('kendi içinde tutarsız qc reddedilir', () => { expect(verifyTwin({ prompt: '√50 sayısını sadeleştir.', answer: '5√3', qc: [{ expr: '√50', equals: '5√3' }] })).toBe(false); });
  it('qc yoksa reddedilir', () => { expect(verifyTwin({ prompt: '2 üzeri -3 kaçtır?', answer: '1/8' })).toBe(false); });
  it('cebirsel cevap ayrıştırılabilirse kabul', () => { expect(verifyTwin({ prompt: '(x-3)(x+3) ifadesini aç.', answer: 'x^2-9', answerKind: 'alg' })).toBe(true); });
});

describe('güvenli metin', () => {
  it('HTML kaçışlanır, matematik korunur', () => {
    const s = safeAi('<img src=x onerror=alert(1)> **dikkat** $x<3$');
    expect(s).not.toContain('<img'); expect(s).toContain('<b>dikkat</b>'); expect(s).toContain('$x<3$');
  });
  it('okunamayan fotoğraf kayıt üretmez', () => { expect(resultToEntry('abcdef123456', 'x', { readable: false })).toBeNull(); });
  it('geçersiz beceri ve hata türü düzeltilir, hatalı ikiz atılır', () => {
    const r = resultToEntry('abcdef123456', 'Deneme', { readable: true, skill: 'YOK', errorTypes: ['uydurma'], question_summary: 'a', whatHappened: 'b', keyIdea: 'c', steps: [{ do: 'd', why: 'e' }], answer: '4',
      twins: [{ prompt: '√64 kaçtır? Bir kare alanı.', answer: '8', qc: [{ expr: '√64', equals: '8' }], hints: ['h'] }, { prompt: '√64 kaçtır? Hatalı.', answer: '9', qc: [{ expr: '√64', equals: '8' }] }] })!;
    expect(r.entry.twins.length).toBe(1); expect(r.dropped).toBe(1); expect(r.entry.errorTypes).toEqual(['kavramsal']); expect(r.entry.skill).toBeTruthy();
  });
});

describe('senkronizasyon', () => {
  it('iki cihazın denemeleri birleşir, kaybolmaz', () => {
    const a = defaultState(), b = defaultState();
    a.attempts.push({ t: 1, itemId: 'i1', skill: 'K1', dims: [], correct: true, hint: 0, conf: null, ctx: 'lesson' }); a.updatedAt = 10;
    b.attempts.push({ t: 2, itemId: 'i2', skill: 'K1', dims: [], correct: false, hint: 1, conf: null, ctx: 'lesson' }); b.updatedAt = 20;
    b.lessonProgress.L1 = { step: 3, done: false, altUsed: [] }; a.lessonProgress.L1 = { step: 5, done: true, altUsed: [] };
    const m = mergeStates(a, b);
    expect(m.attempts.map((x) => x.itemId)).toEqual(['i1', 'i2']); expect(m.lessonProgress.L1.done).toBe(true); expect(m.updatedAt).toBe(20);
  });
  it('paylaşılmayan notlar sunucuya gitmez', () => {
    const s = defaultState();
    s.notes.push({ id: 'n1', t: 1, text: 'özel', shared: false }, { id: 'n2', t: 2, text: 'açık', shared: true });
    s.reflections.push({ t: 1, lessonId: 'L', understood: 'x', confusing: '', firstMove: '', check: '', selfRating: 3, shared: false });
    const c = shareableCopy(s);
    expect(c.notes.map((n) => n.id)).toEqual(['n2']); expect(c.reflections.length).toBe(0);
  });
});
