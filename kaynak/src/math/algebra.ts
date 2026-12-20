/**
 * Cebirsel ifade denetimi — tek ya da çok değişkenli polinom/rasyonel ifadelerin eşdeğerliğini
 * birkaç rastgele olmayan noktada sayısal değerlendirme ile sınar (tam sayı katsayılı 8. sınıf
 * ifadeleri için güvenilir). Ayrıca "çarpanlarına ayrılmış mı / açılmış mı" biçim denetimi yapar.
 */
const VARS = 'abcmnkpqrtuvwxyz';

export function normalizeAlg(s: string): string {
  return s
    .replace(/\s+/g, '')
    .replace(/[²]/g, '^2').replace(/[³]/g, '^3')
    .replace(/[·⋅×*]/g, '*')
    .replace(/[−–—]/g, '-')
    .replace(/,/g, '.')
    .replace(/^[a-z]=/i, '') // "x=4" → "4"
    .toLowerCase();
}

type Tok = { t: 'n'; v: number } | { t: 'v'; v: string } | { t: 'o'; v: string } | { t: '(' } | { t: ')' };
function tokenize(s: string): Tok[] {
  const out: Tok[] = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\d|\./.test(c)) { let j = i; while (j < s.length && /[\d.]/.test(s[j])) j++; out.push({ t: 'n', v: parseFloat(s.slice(i, j)) }); i = j; continue; }
    if (VARS.includes(c)) { out.push({ t: 'v', v: c }); i++; continue; }
    if ('+-*/^'.includes(c)) { out.push({ t: 'o', v: c }); i++; continue; }
    if (c === '(') { out.push({ t: '(' }); i++; continue; }
    if (c === ')') { out.push({ t: ')' }); i++; continue; }
    throw new Error(`Tanınmayan karakter: "${c}"`);
  }
  return out;
}

export function evalAlg(input: string, env: Record<string, number>): number {
  const toks = tokenize(normalizeAlg(input)); let p = 0;
  if (!toks.length) throw new Error('Boş cevap');
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === 'o' && (peek() as any).v === v;
  const startsAtom = () => peek() && (peek().t === 'n' || peek().t === 'v' || peek().t === '(');
  const expr = (): number => { let v = term(); while (isOp('+') || isOp('-')) { const o = (toks[p++] as any).v; const r = term(); v = o === '+' ? v + r : v - r; } return v; };
  const term = (): number => {
    let v = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) { const o = (toks[p++] as any).v; const r = unary(); v = o === '*' ? v * r : v / r; }
      else if (startsAtom()) v *= power();
      else break;
    }
    return v;
  };
  const unary = (): number => { if (isOp('-')) { p++; return -unary(); } if (isOp('+')) { p++; return unary(); } return power(); };
  const power = (): number => {
    const b = atom();
    if (isOp('^')) { p++; let neg = false; if (isOp('-')) { neg = true; p++; } const e = toks[p++]; if (!e || e.t !== 'n') throw new Error('Üs sayı olmalı'); return b ** (neg ? -e.v : e.v); }
    return b;
  };
  const atom = (): number => {
    const t = toks[p++];
    if (!t) throw new Error('İfade eksik');
    if (t.t === 'n') return t.v;
    if (t.t === 'v') { if (!(t.v in env)) throw new Error(`Bilinmeyen değişken: ${t.v}`); return env[t.v]; }
    if (t.t === '(') { const v = expr(); if (toks[p]?.t !== ')') throw new Error('Parantez kapanmadı'); p++; return v; }
    throw new Error('Beklenmeyen sembol');
  };
  const v = expr();
  if (p !== toks.length) throw new Error('İfadenin sonunda fazladan sembol var');
  return v;
}

const POINTS = [
  { x: 2, y: 3, a: 5, b: 7, m: 3, n: 4, k: 2, p: 11, q: 13, r: 17, t: 19, c: 23, u: 6, v: 8, w: 9, z: 10 },
  { x: -3, y: 5, a: -2, b: 3, m: 7, n: -2, k: 5, p: 3, q: -4, r: 2, t: 7, c: -5, u: 4, v: -3, w: 2, z: -1 },
  { x: 1.5, y: -2.5, a: 0.5, b: -1.5, m: -4, n: 2.5, k: -3, p: 1.25, q: 6, r: -0.5, t: 4, c: 3, u: -2, v: 5, w: -6, z: 7 },
  { x: 7, y: 11, a: 13, b: -5, m: 0.25, n: 9, k: 8, p: -6, q: 2, r: 5, t: -3, c: 1, u: 10, v: 12, w: 3, z: 4 },
];

export function algEquivalent(a: string, b: string): boolean {
  for (const env of POINTS) {
    const x = evalAlg(a, env), y = evalAlg(b, env);
    if (!isFinite(x) || !isFinite(y)) continue;
    if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x), Math.abs(y))) return false;
  }
  return true;
}

/** Üst düzeyde (parantez dışında) toplama/çıkarma yoksa ve en az bir parantez varsa "çarpanlarına ayrılmış" sayılır */
export function isFactoredForm(input: string): boolean {
  const s = normalizeAlg(input).replace(/^-/, '');
  let depth = 0; let hasParen = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(') { depth++; hasParen = true; }
    else if (c === ')') depth--;
    else if ((c === '+' || c === '-') && depth === 0 && i > 0 && s[i - 1] !== '^') return false;
  }
  return hasParen;
}
/** Parantez yoksa "açılmış" sayılır */
export const isExpandedForm = (input: string) => !normalizeAlg(input).includes('(');

export type AlgCheck = { ok: true; formOk: boolean } | { ok: false; reason: 'parse'; message: string } | { ok: false; reason: 'wrong' };
export function checkAlg(student: string, expected: string, form?: 'factored' | 'expanded'): AlgCheck {
  try { evalAlg(student, POINTS[0]); } catch (e: any) { return { ok: false, reason: 'parse', message: e.message }; }
  let eq = false;
  try { eq = algEquivalent(student, expected); } catch (e: any) { return { ok: false, reason: 'parse', message: e.message }; }
  if (!eq) return { ok: false, reason: 'wrong' };
  const formOk = form === 'factored' ? isFactoredForm(student) : form === 'expanded' ? isExpandedForm(student) : true;
  return { ok: true, formOk };
}

/** Ham önizleme (TeX) */
export function algToTex(input: string): string {
  try { evalAlg(input, POINTS[0]); } catch { return ''; }
  return normalizeAlg(input).replace(/\*/g, '\\cdot ').replace(/\^(-?\d+)/g, '^{$1}').replace(/\./g, '{,}');
}
