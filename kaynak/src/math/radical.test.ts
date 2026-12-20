import { describe, it, expect } from 'vitest';
import { parse, nfEq, nfToTex, checkAnswer, isSimplestForm, splitSquare, evalNum, floorSqrt } from './radical';

const eq = (a: string, b: string) => nfEq(parse(a), parse(b));

describe('kareköklü ifade motoru', () => {
  it('karesiz ayrıştırma', () => {
    expect(splitSquare(48)).toEqual({ k: 4, m: 3 });
    expect(splitSquare(72)).toEqual({ k: 6, m: 2 });
    expect(splitSquare(49)).toEqual({ k: 7, m: 1 });
    expect(splitSquare(30)).toEqual({ k: 1, m: 30 });
  });
  it('eşdeğer biçimleri tanır', () => {
    expect(eq('2√12', '4√3')).toBe(true);
    expect(eq('√48', '4√3')).toBe(true);
    expect(eq('4kök3', '4√3')).toBe(true);
    expect(eq('4 sqrt(3)', '√48')).toBe(true);
    expect(eq('√3*√12', '6')).toBe(true);
    expect(eq('√3√12', '6')).toBe(true);
    expect(eq('√72/√2', '6')).toBe(true);
    expect(eq('√(0,49)', '0,7')).toBe(true);
    expect(eq('√2,25', '1,5')).toBe(true);
    expect(eq('√0,09', '0.3')).toBe(true);
    expect(eq('2√5+√20', '4√5')).toBe(true);
    expect(eq('√50-√8', '3√2')).toBe(true);
    expect(eq('6/√2', '3√2')).toBe(true);
    expect(eq('(2√3)^2', '12')).toBe(true);
    expect(eq('−2√5', '-√20')).toBe(true);
    expect(eq('3/2', '1,5')).toBe(true);
  });
  it('yanlışı yanlış bulur — √ toplamaya dağılmaz', () => {
    expect(eq('√9+√16', '√25')).toBe(false);
    expect(eq('√2+√3', '√5')).toBe(false);
    expect(eq('2√3', '√6')).toBe(false);
  });
  it('sadelik denetimi', () => {
    expect(isSimplestForm('4√3')).toBe(true);
    expect(isSimplestForm('2√12')).toBe(false);
    expect(isSimplestForm('√48')).toBe(false);
    expect(isSimplestForm('√16')).toBe(false);
    expect(isSimplestForm('7')).toBe(true);
    expect(isSimplestForm('√30')).toBe(true);
    expect(isSimplestForm('3√2+√2')).toBe(false);
    expect(isSimplestForm('3/2')).toBe(true);
    expect(isSimplestForm('6/4')).toBe(false);
  });
  it('checkAnswer', () => {
    expect(checkAnswer('2√12', '4√3')).toEqual({ ok: true, simplest: false });
    expect(checkAnswer('4√3', '4√3')).toEqual({ ok: true, simplest: true });
    const r = checkAnswer('2√3', '4√3');
    expect(r.ok).toBe(false);
    expect(checkAnswer('4√', '4√3').ok).toBe(false);
    expect(checkAnswer('√-4', '2').ok).toBe(false);
  });
  it('TeX gösterimi', () => {
    expect(nfToTex(parse('√48'))).toBe('4\\sqrt{3}');
    expect(nfToTex(parse('√0,49'))).toBe('\\frac{7}{10}');
  });
  it('sayısal değer', () => {
    expect(evalNum('√2')).toBeCloseTo(1.41421, 4);
    expect(floorSqrt(40)).toBe(6);
    expect(floorSqrt(49)).toBe(7);
  });
});
import { rawToTex } from './radical';
describe('ham önizleme sadeleştirmez', () => {
  it('2√12 olduğu gibi kalır', () => {
    expect(rawToTex('2√12')).toBe('2\\sqrt{12}');
    expect(rawToTex('√(0,49)')).toBe('\\sqrt{0{,}49}');
    expect(rawToTex('3kök2*√2')).toBe('3\\sqrt{2}\\cdot \\sqrt{2}');
    expect(rawToTex('4√')).toBe('');
  });
});
describe('üsler', () => {
  it('negatif ve sıfır üs, bilimsel gösterim', () => {
    expect(nfEq(parse('2^-3'), parse('1/8'))).toBe(true);
    expect(nfEq(parse('(-2)^3'), parse('-8'))).toBe(true);
    expect(nfEq(parse('-2^2'), parse('-4'))).toBe(true);
    expect(nfEq(parse('5^0'), parse('1'))).toBe(true);
    expect(nfEq(parse('3,2·10^5'), parse('320000'))).toBe(true);
    expect(nfEq(parse('4,5*10^(-3)'), parse('0,0045'))).toBe(true);
    expect(nfEq(parse('(2/3)^-2'), parse('9/4'))).toBe(true);
    expect(nfEq(parse('3²'), parse('9'))).toBe(true);
  });
});
