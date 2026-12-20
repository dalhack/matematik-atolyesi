import { describe, it, expect } from 'vitest';
import { defaultState, type Attempt } from './store';
import { mastery, scheduleAfterLesson, scheduleAfterReview, DAY, nextIndependent, scoreDiagnostic, recurringErrors, firstStepSupport, topoSkills, route } from './adaptive';
import { lessons } from '../content';

const at = (p: Partial<Attempt>): Attempt => ({ t: Date.now(), itemId: 'x', skill: 'K1', dims: ['islem'], correct: true, hint: 0, conf: 2, ctx: 'lesson', ...p });

describe('uyarlanabilir motor', () => {
  it('yalnızca doğru oranı ustalık için yetmez (transfer + gerekçe gerekir)', () => {
    const only = Array.from({ length: 6 }, (_, i) => at({ itemId: 'i' + i, dims: ['islem', 'kavram'] }));
    expect(mastery(only, 'K1')).toBe('gelisiyor');
    const full = [...only, at({ dims: ['transfer'] }), at({ dims: ['gerekce'] })];
    expect(mastery(full, 'K1')).toBe('ustalasti');
  });
  it('ipucuyla çözülenler bağımsız sayılmaz', () => {
    const hinted = Array.from({ length: 8 }, () => at({ hint: 4, dims: ['islem', 'transfer', 'gerekce'] }));
    expect(mastery(hinted, 'K1')).not.toBe('ustalasti');
  });
  it('aralıklı tekrar 1-3-7-14 ve uyarlama', () => {
    const s = defaultState(); const now = 1_000_000;
    scheduleAfterLesson(s, 'K1', now);
    expect(s.review.K1.due).toBe(now + DAY);
    scheduleAfterReview(s, 'K1', 0.7, 1, now); expect(s.review.K1.stage).toBe(1); expect(s.review.K1.due).toBe(now + 3 * DAY);
    scheduleAfterReview(s, 'K1', 1, 0, now); expect(s.review.K1.stage).toBe(3); // rahat → basamak atlar
    scheduleAfterReview(s, 'K1', 0.3, 2, now); expect(s.review.K1.stage).toBe(2); expect(s.review.K1.due).toBe(now + DAY);
  });
  it('bağımsız bölümde zorluk uyarlanır ve yeterli kanıtta durur', () => {
    const pool = lessons[0].independent;
    const first = nextIndependent(pool, [])!; expect(first.difficulty).toBe(2);
    const second = nextIndependent(pool, [{ id: first.id, correct: true, hint: 0 }])!; expect(second.difficulty).toBe(3);
    expect(nextIndependent(pool, [{ id: first.id, correct: true, hint: 0 }, { id: second.id, correct: true, hint: 0 }])).toBeNull();
    const easier = nextIndependent(pool, [{ id: first.id, correct: false, hint: 0 }])!; expect(easier.difficulty).toBe(1);
  });
  it('tanılama: "henüz öğrenmedim" başarısızlık değil, başlanmadı', () => {
    const r = scoreDiagnostic([at({ ctx: 'diag', skill: 'K3', notLearned: true, correct: false }), at({ ctx: 'diag', skill: 'K1' })]);
    expect(r.K3).toBe('baslanmadi'); expect(r.K1).toBe('guclu');
  });
  it('doğru cevap + yanlış gerekçe güçlü sayılmaz', () => {
    const r = scoreDiagnostic([at({ ctx: 'diag', skill: 'K2', reasonCorrect: false }), at({ ctx: 'diag', skill: 'K2', reasonCorrect: false })]);
    expect(r.K2).toBe('gelisiyor');
  });
  it('tekrarlayan hata türü tespiti', () => {
    expect(recurringErrors([at({ correct: false, errorType: 'kuralYanlis' }), at({}), at({ correct: false, errorType: 'kuralYanlis' })])).toEqual(['kuralYanlis']);
  });
  it('ilk adım desteği azalır', () => {
    const good = Array.from({ length: 5 }, () => at({ dims: ['ilkAdim'] }));
    expect(firstStepSupport(good).level).toBe(0);
    expect(firstStepSupport([]).level).toBe(2);
  });
  it('rota ön koşul sırasında', () => {
    const t = topoSkills(); expect(t.indexOf('S0')).toBeLessThan(t.indexOf('K3')); expect(t.indexOf('K3')).toBeLessThan(t.indexOf('K5'));
    const r = route(defaultState()); expect(r.find((x) => x.skill === 'K2')!.unlocked).toBe(false);
    expect(r.find((x) => x.skill === 'K1')!.unlocked).toBe(true);
    expect(r.find((x) => x.skill === 'S0')!.unlocked).toBe(true);
  });
});

describe('zor mod', () => {
  it('zor modda en zor sorudan başlar ve ancak iki zor doğru ile biter', async () => {
    const { lgsItems } = await import('../content');
    const pool = [...lessons[1].independent, ...lgsItems.filter((i) => i.skill === 'K2' && i.difficulty === 3)];
    const a = nextIndependent(pool, [], { hard: true })!; expect(a.difficulty).toBe(3);
    const easy = pool.find((p) => p.difficulty === 1)!;
    expect(nextIndependent(pool, [{ id: easy.id, correct: true, hint: 0 }, { id: a.id, correct: true, hint: 0 }], { hard: true })).not.toBeNull();
    const b = pool.find((p) => p.difficulty === 3 && p.id !== a.id)!;
    expect(nextIndependent(pool, [{ id: a.id, correct: true, hint: 0 }, { id: b.id, correct: true, hint: 0 }], { hard: true })).toBeNull();
  });
});
