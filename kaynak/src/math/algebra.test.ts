import { describe, it, expect } from 'vitest';
import { algEquivalent, checkAlg, isFactoredForm, evalAlg } from './algebra';

describe('cebir denetimi', () => {
  it('özdeşlikler', () => {
    expect(algEquivalent('(a+b)^2', 'a^2+2ab+b^2')).toBe(true);
    expect(algEquivalent('(x-3)(x+3)', 'x²-9')).toBe(true);
    expect(algEquivalent('(a+b)^2', 'a^2+b^2')).toBe(false);
    expect(algEquivalent('2(x+4)', '2x+8')).toBe(true);
    expect(algEquivalent('3x·2x', '6x^2')).toBe(true);
    expect(algEquivalent('-(x-5)', '5-x')).toBe(true);
  });
  it('biçim denetimi', () => {
    expect(isFactoredForm('(x-3)(x+3)')).toBe(true);
    expect(isFactoredForm('x(x+3)')).toBe(true);
    expect(isFactoredForm('(x+3)^2')).toBe(true);
    expect(isFactoredForm('x^2+3x')).toBe(false);
    expect(isFactoredForm('(x+1)(x+2)+1')).toBe(false);
    expect(checkAlg('x^2-9', '(x-3)(x+3)', 'factored')).toEqual({ ok: true, formOk: false });
    expect(checkAlg('(x+3)(x-3)', '(x-3)(x+3)', 'factored')).toEqual({ ok: true, formOk: true });
  });
  it('denklem cevabı "x=4" biçimini kabul eder', () => {
    expect(evalAlg('x=4', {})).toBe(4);
    expect(checkAlg('x=7/2', '3,5').ok).toBe(true);
  });
});
