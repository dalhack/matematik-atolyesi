/**
 * Kareköklü ifade motoru — deterministik, harici bağımlılık yok.
 *
 * Bir ifadeyi  Σ (rasyonel katsayı) · √(karesiz doğal sayı)  biçiminde
 * normal forma çevirir. İki ifade aynı normal forma sahipse eşdeğerdir.
 * Öğrenci girdisi esnektir: "4√3", "4kök3", "4 sqrt(3)", "√48", "2√12",
 * "0,7", "3/2", "-2√5+√20", "√(0,49)", "√3·√12", "√72/√2" gibi.
 */

// ---------- Rasyonel sayılar ----------
export interface Q { n: number; d: number }

const gcd = (a: number, b: number): number => {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};
export const q = (n: number, d = 1): Q => {
  if (d === 0) throw new Error('Sıfıra bölme');
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
};
export const qadd = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const qmul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const qdiv = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n);
export const qneg = (a: Q) => q(-a.n, a.d);
export const qeq = (a: Q, b: Q) => a.n === b.n && a.d === b.d;
export const qval = (a: Q) => a.n / a.d;

/** "0,25" / "1.5" / "7" → kesir */
export function parseDecimal(s: string): Q {
  s = s.replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(s)) throw new Error('Sayı okunamadı: ' + s);
  const [i, f = ''] = s.split('.');
  const d = 10 ** f.length;
  return q(parseInt(i + f, 10), d);
}

/** n = k² · m, m karesiz */
export function splitSquare(n: number): { k: number; m: number } {
  if (!Number.isInteger(n) || n < 0) throw new Error('Doğal sayı bekleniyordu');
  if (n === 0) return { k: 0, m: 1 };
  let k = 1, m = n;
  for (let p = 2; p * p <= m; p++) {
    while (m % (p * p) === 0) { m /= p * p; k *= p; }
  }
  return { k, m };
}
export const isPerfectSquare = (n: number) => Number.isInteger(n) && n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;

export function primeFactors(n: number): number[] {
  const out: number[] = [];
  for (let p = 2; p * p <= n; p++) while (n % p === 0) { out.push(p); n /= p; }
  if (n > 1) out.push(n);
  return out;
}

// ---------- Normal form ----------
/** Anahtar: karesiz kök içi (1 = rasyonel kısım), değer: katsayı */
export type NF = Map<number, Q>;

const nfAddTerm = (nf: NF, m: number, c: Q) => {
  const prev = nf.get(m) ?? q(0);
  const s = qadd(prev, c);
  if (s.n === 0) nf.delete(m); else nf.set(m, s);
};
export const nfConst = (c: Q): NF => { const f: NF = new Map(); if (c.n) f.set(1, c); return f; };
/** √(p/q) için normal form: √(p/q) = √(p·q)/q */
export function nfSqrtOfRational(r: Q): NF {
  if (r.n < 0) throw new Error('Negatif sayının gerçek sayılarda karekökü yoktur');
  const { k, m } = splitSquare(r.n * r.d);
  const f: NF = new Map();
  if (k !== 0) f.set(m, q(k, r.d));
  return f;
}
export function nfAdd(a: NF, b: NF): NF { const r: NF = new Map(a); b.forEach((c, m) => nfAddTerm(r, m, c)); return r; }
export function nfNeg(a: NF): NF { const r: NF = new Map(); a.forEach((c, m) => r.set(m, qneg(c))); return r; }
export function nfMul(a: NF, b: NF): NF {
  const r: NF = new Map();
  a.forEach((ca, ma) => b.forEach((cb, mb) => {
    const g = gcd(ma, mb);
    // √ma·√mb = √(ma·mb) = g·√(ma/g · mb/g)  (ma, mb karesiz)
    const rest = (ma / g) * (mb / g);
    const { k, m } = splitSquare(rest);
    nfAddTerm(r, m, qmul(qmul(ca, cb), q(g * k)));
  }));
  return r;
}
/** Yalnızca tek terimli paydaya bölme (müfredat sınırı: paydada birden fazla terim yok) */
export function nfDiv(a: NF, b: NF): NF {
  if (b.size !== 1) throw new Error('Paydada tek terim olmalı');
  const [[mb, cb]] = [...b.entries()];
  // 1/(c√m) = √m/(c·m)
  const inv: NF = new Map([[mb, q(cb.d, cb.n * mb)]]);
  return nfMul(a, inv);
}
export function nfSqrt(a: NF): NF {
  // Yalnızca rasyonel sayının karekökü ya da tam kare ifade (ör. √(√16)) desteklenmez → rasyonel gerekli
  if (a.size === 0) return new Map();
  if (a.size === 1 && a.has(1)) return nfSqrtOfRational(a.get(1)!);
  // (c√m)² gibi değil; √(a√b) müfredat dışı
  throw new Error('Kök içinde yalnızca sayı olmalı');
}
export function nfEq(a: NF, b: NF): boolean {
  if (a.size !== b.size) return false;
  for (const [m, c] of a) { const o = b.get(m); if (!o || !qeq(o, c)) return false; }
  return true;
}
export function nfValue(a: NF): number { let s = 0; a.forEach((c, m) => (s += qval(c) * Math.sqrt(m))); return s; }
export const nfIsRational = (a: NF) => a.size === 0 || (a.size === 1 && a.has(1));

// ---------- Ayrıştırıcı ----------
type Tok = { t: 'num'; v: Q; raw: string } | { t: 'op'; v: string } | { t: 'sqrt' } | { t: 'lp' } | { t: 'rp' };

export function normalizeInput(s: string): string {
  return s
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/karekök|karekok|kök|kok|sqrt|v(?=\d|\()|r(?=\d|\()/g, '√')
    .replace(/[²]/g, '^2').replace(/[³]/g, '^3').replace(/[×x·⋅*]/g, '*')
    .replace(/[÷:]/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
    .replace(/[{]/g, '(').replace(/[}]/g, ')');
}

function tokenize(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\d/.test(ch)) {
      let j = i; while (j < s.length && /[\d.,]/.test(s[j])) j++;
      const raw = s.slice(i, j);
      out.push({ t: 'num', v: parseDecimal(raw), raw });
      i = j; continue;
    }
    if (ch === '√') { out.push({ t: 'sqrt' }); i++; continue; }
    if (ch === '(') { out.push({ t: 'lp' }); i++; continue; }
    if (ch === ')') { out.push({ t: 'rp' }); i++; continue; }
    if ('+-*/^'.includes(ch)) { out.push({ t: 'op', v: ch }); i++; continue; }
    throw new Error(`Tanınmayan karakter: "${ch}"`);
  }
  return out;
}

/** Gramer: expr := term (('+'|'-') term)* ; term := unary (('*'|'/'|örtük) unary)* ;
 *  unary := '-' unary | power ; power := atom ('^' num)? ; atom := num | '√' atom | '(' expr ')' */
export function parse(input: string): NF {
  const toks = tokenize(normalizeInput(input));
  if (!toks.length) throw new Error('Boş cevap');
  let p = 0;
  const peek = () => toks[p];
  const expr = (): NF => {
    let v = term();
    while (peek() && peek().t === 'op' && ((peek() as any).v === '+' || (peek() as any).v === '-')) {
      const op = (toks[p++] as any).v;
      const r = term();
      v = op === '+' ? nfAdd(v, r) : nfAdd(v, nfNeg(r));
    }
    return v;
  };
  const startsAtom = (t?: Tok) => !!t && (t.t === 'num' || t.t === 'sqrt' || t.t === 'lp');
  const term = (): NF => {
    let v = unary();
    for (;;) {
      const t = peek();
      if (t && t.t === 'op' && (t.v === '*' || t.v === '/')) {
        p++; const r = unary();
        v = t.v === '*' ? nfMul(v, r) : nfDiv(v, r);
      } else if (startsAtom(t)) {
        v = nfMul(v, power()); // örtük çarpma: 4√3, 2(√5)
      } else break;
    }
    return v;
  };
  const unary = (): NF => {
    const t = peek();
    if (t && t.t === 'op' && t.v === '-') { p++; return nfNeg(unary()); }
    if (t && t.t === 'op' && t.v === '+') { p++; return unary(); }
    return power();
  };
  const power = (): NF => {
    let b = atom();
    const t = peek();
    if (t && t.t === 'op' && t.v === '^') {
      p++;
      let neg = false;
      if (toks[p] && toks[p].t === 'op' && (toks[p] as any).v === '-') { neg = true; p++; }
      let paren = false;
      if (toks[p] && toks[p].t === 'lp') { paren = true; p++; if (toks[p] && toks[p].t === 'op' && (toks[p] as any).v === '-') { neg = !neg; p++; } }
      const e = toks[p++];
      if (!e || e.t !== 'num' || e.v.d !== 1) throw new Error('Üs tam sayı olmalı');
      if (paren) { if (!toks[p] || toks[p].t !== 'rp') throw new Error('Parantez kapanmadı'); p++; }
      if (e.v.n > 60) throw new Error('Üs çok büyük');
      let r: NF = nfConst(q(1));
      for (let i = 0; i < e.v.n; i++) r = nfMul(r, b);
      if (neg) { if (r.size === 0) throw new Error('Sıfırın negatif kuvveti tanımsız'); r = nfDiv(nfConst(q(1)), r); }
      b = r;
    }
    return b;
  };
  const atom = (): NF => {
    const t = toks[p++];
    if (!t) throw new Error('İfade eksik');
    if (t.t === 'num') return nfConst(t.v);
    if (t.t === 'sqrt') return nfSqrt(atomNoImplicit());
    if (t.t === 'lp') { const v = expr(); if (!toks[p] || toks[p].t !== 'rp') throw new Error('Parantez kapanmadı'); p++; return v; }
    throw new Error('Beklenmeyen sembol');
  };
  // √ sonrası: √48 ya da √(…) ya da √√… ; "√2,25"
  const atomNoImplicit = (): NF => atom();
  const v = expr();
  if (p !== toks.length) throw new Error('İfadenin sonunda fazladan sembol var');
  return v;
}

// ---------- Sadelik denetimi (sözdizimsel) ----------
/** Öğrencinin yazdığı biçim "en sade" mi? Her kök içi karesiz, aynı kök içleri birleşik, kökte tam kare yok. */
export function isSimplestForm(input: string): boolean {
  let s: string;
  try { s = normalizeInput(input); parse(input); } catch { return false; }
  const fr = s.match(/^-?(\d+)\/(\d+)$/);
  if (fr) return gcd(+fr[1], +fr[2]) === 1 && +fr[2] > 1;
  if (/[*/^()]/.test(s)) {
    // çarpma/bölme/parantez varsa sade değildir (ör. √3*√12)
    return false;
  }
  const terms = s.replace(/^-/, '').split(/[+-]/).filter(Boolean);
  const seen = new Set<number>();
  for (const tm of terms) {
    const m = tm.match(/^(\d+(?:[.,]\d+)?)?(√(\d+(?:[.,]\d+)?))?$/);
    if (!m) return false;
    if (m[1] && m[1] === '1' && m[2]) return false; // 1√3
    if (m[3]) {
      if (/[.,]/.test(m[3])) return false;
      const r = parseInt(m[3], 10);
      if (r <= 1) return false;
      if (splitSquare(r).k !== 1) return false;
      if (seen.has(r)) return false; seen.add(r);
    } else { if (seen.has(1)) return false; seen.add(1); }
  }
  return true;
}

// ---------- Gösterim ----------
const qTex = (c: Q) => (c.d === 1 ? String(c.n) : `\\frac{${c.n}}{${c.d}}`).replace('.', '{,}');
export function nfToTex(a: NF): string {
  if (a.size === 0) return '0';
  const parts: string[] = [];
  [...a.entries()].sort((x, y) => x[0] - y[0]).forEach(([m, c], idx) => {
    const neg = c.n < 0; const ac = q(Math.abs(c.n), c.d);
    let body: string;
    if (m === 1) body = qTex(ac);
    else if (ac.n === 1 && ac.d === 1) body = `\\sqrt{${m}}`;
    else if (ac.d === 1) body = `${ac.n}\\sqrt{${m}}`;
    else body = `\\frac{${ac.n === 1 ? '' : ac.n}\\sqrt{${m}}}{${ac.d}}`;
    parts.push((neg ? '-' : idx ? '+' : '') + body);
  });
  return parts.join('');
}
/** Düz metin girdisini TeX'e (önizleme için) */
export function inputToTex(input: string): string {
  try { return nfToTex(parse(input)); } catch { return ''; }
}

// ---------- Cevap karşılaştırma ----------
export type CheckResult =
  | { ok: true; simplest: boolean }
  | { ok: false; reason: 'parse'; message: string }
  | { ok: false; reason: 'wrong'; studentValue: number };

export function checkAnswer(student: string, expected: string): CheckResult {
  let s: NF;
  try { s = parse(student); } catch (e: any) { return { ok: false, reason: 'parse', message: e.message }; }
  const exp = parse(expected);
  if (nfEq(s, exp)) return { ok: true, simplest: isSimplestForm(student) };
  return { ok: false, reason: 'wrong', studentValue: nfValue(s) };
}

export const floorSqrt = (n: number) => Math.floor(Math.sqrt(n) + 1e-12);
export const evalNum = (input: string) => nfValue(parse(input));

/** Öğrencinin yazdığını OLDUĞU GİBİ TeX'e çevirir (sadeleştirmeden — cevabı ele vermemek için). Okunamazsa ''. */
export function rawToTex(input: string): string {
  try { parse(input); } catch { return ''; }
  const build = (s: string): string => {
    let out = '';
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '√') {
        if (s[i + 1] === '(') {
          let depth = 0, j = i + 1;
          for (; j < s.length; j++) { if (s[j] === '(') depth++; else if (s[j] === ')') { depth--; if (depth === 0) break; } }
          out += `\\sqrt{${build(s.slice(i + 2, j))}}`; i = j;
        } else {
          const m = s.slice(i + 1).match(/^\d+([.,]\d+)?/);
          if (m) { out += `\\sqrt{${m[0]}}`; i += m[0].length; } else out += '\\sqrt{}';
        }
      } else out += s[i];
    }
    return out;
  };
  return build(normalizeInput(input)).replace(/\*/g, '\\cdot ').replace(/,/g, '{,}').replace(/\^(\d+)/g, '^{$1}');
}
