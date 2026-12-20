import { describe, it, expect } from 'vitest';
import { applyLocal } from './feedback';
import { toSpeech } from '../voice/speech';
import { defaultState, mergeStates } from '../engine/store';

describe('geri bildirim uyarlaması', () => {
  it('zor → beceri kolaylaşır, tekrar planlanır; kolay → zorlaşır', () => {
    const s = defaultState();
    applyLocal(s, 'zor', { skill: 'K1' }); applyLocal(s, 'zor', { skill: 'K1' }); applyLocal(s, 'zor', { skill: 'K1' });
    expect(s.adapt.skill.K1).toBe(-2); expect(s.review.K1).toBeTruthy();
    applyLocal(s, 'kolay', { skill: 'F11' }); expect(s.adapt.skill.F11).toBe(1);
  });
  it('hata → soru gizlenir; sıkıcı → tür seyrekleşir', () => {
    const s = defaultState();
    applyLocal(s, 'hata', { itemId: 'X1' }); applyLocal(s, 'hata', { itemId: 'X1' });
    expect(s.adapt.hidden).toEqual(['X1']);
    applyLocal(s, 'sikici', { itemType: 'mc' }); expect(s.adapt.typeBore.mc).toBe(1);
  });
  it('iki cihazın geri bildirimleri birleşir', () => {
    const a = defaultState(), b = defaultState();
    a.feedback.push({ id: '1', t: 1, kind: 'zor', text: '', context: {}, shareParents: true, synced: false });
    b.feedback.push({ id: '2', t: 2, kind: 'fikir', text: 'x', context: {}, shareParents: false, synced: true });
    b.adapt.hidden.push('Q'); b.updatedAt = 5;
    const m = mergeStates(a, b);
    expect(m.feedback.map((f) => f.id)).toEqual(['1', '2']); expect(m.adapt.hidden).toEqual(['Q']);
  });
});

describe('sesli okuma metni', () => {
  it('matematik Türkçe okunur', () => {
    const t = toSpeech('Sonuç: $\\sqrt{48} = 4\\sqrt{3}$ ve $x^2$');
    expect(t).toContain('karekök 48'); expect(t).toContain('eşittir'); expect(t).toContain('kare');
  });
  it('HTML temizlenir', () => { expect(toSpeech('<b>Kalın</b> yazı<br>yeni')).toBe('Kalın yazı. yeni'); });
  it('kesir', () => { expect(toSpeech('$\\frac{3}{4}$')).toContain('3 bölü 4'); });
});
