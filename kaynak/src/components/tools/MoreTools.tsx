import { useMemo, useState } from 'react';
import { primeFactors, nfToTex, parse } from '../../math/radical';
import { MathBlock, Tex } from '../Tex';

const fmt = (x: number, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace('.', ',');
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

// ---------- EBOB / EKOK ----------
export function EbobEkok() {
  const [a, setA] = useState(24); const [b, setB] = useState(36);
  const fa = useMemo(() => primeFactors(a), [a]); const fb = useMemo(() => primeFactors(b), [b]);
  const cnt = (f: number[]) => f.reduce((m, p) => ({ ...m, [p]: (m[p] ?? 0) + 1 }), {} as Record<number, number>);
  const ca = cnt(fa), cb = cnt(fb);
  const primes = [...new Set([...fa, ...fb])].sort((x, y) => x - y);
  const pw = (p: number, e: number) => (e === 0 ? '' : e === 1 ? `${p}` : `${p}^{${e}}`);
  const ebobTex = primes.map((p) => pw(p, Math.min(ca[p] ?? 0, cb[p] ?? 0))).filter(Boolean).join('\\cdot ') || '1';
  const ekokTex = primes.map((p) => pw(p, Math.max(ca[p] ?? 0, cb[p] ?? 0))).filter(Boolean).join('\\cdot ');
  const ebob = gcd(a, b), ekok = (a * b) / ebob;
  return (
    <div className="tool">
      <div className="row gap wrap">
        <label>1. sayı <input className="num-in" type="number" min={2} max={500} value={a} onChange={(e) => setA(Math.max(2, Math.min(500, +e.target.value || 2)))} /></label>
        <label>2. sayı <input className="num-in" type="number" min={2} max={500} value={b} onChange={(e) => setB(Math.max(2, Math.min(500, +e.target.value || 2)))} /></label>
      </div>
      <table className="mini factor-table"><thead><tr><th></th>{primes.map((p) => <th key={p}>{p}</th>)}</tr></thead>
        <tbody>
          <tr><th>{a}</th>{primes.map((p) => <td key={p}>{ca[p] ?? 0}</td>)}</tr>
          <tr><th>{b}</th>{primes.map((p) => <td key={p}>{cb[p] ?? 0}</td>)}</tr>
        </tbody></table>
      <p className="small muted">Tablodaki sayılar: o asal çarpandan kaç tane var (üs).</p>
      <MathBlock tex={`\\text{EBOB} = ${ebobTex} = ${ebob} \\qquad \\text{EKOK} = ${ekokTex} = ${ekok}`} />
      <p className="small">EBOB: <b>ortak</b> çarpanlar, <b>küçük</b> üslerle (ikisini de tam bölen en büyük sayı). EKOK: <b>tüm</b> çarpanlar, <b>büyük</b> üslerle (ikisinin de katı olan en küçük sayı). {ebob === 1 ? <b>Bu iki sayı aralarında asal.</b> : null} Kontrol: EBOB × EKOK = {ebob} × {ekok} = {ebob * ekok} = {a} × {b}.</p>
    </div>
  );
}

// ---------- Bilimsel gösterim ----------
export function SciNotation() {
  const [m, setM] = useState(3.2); const [e, setE] = useState(5);
  const value = m * 10 ** e;
  const dec = e >= 0 ? Math.round(value).toLocaleString('tr-TR') : value.toFixed(Math.abs(e) + 2).replace(/0+$/, '').replace('.', ',');
  return (
    <div className="tool">
      <label className="slider">Katsayı: <b>{fmt(m, 1)}</b> (1 ≤ a &lt; 10)<input type="range" min={1} max={9.9} step={0.1} value={m} onChange={(ev) => setM(+ev.target.value)} /></label>
      <label className="slider">10'un kuvveti: <b>{e}</b><input type="range" min={-9} max={12} value={e} onChange={(ev) => setE(+ev.target.value)} /></label>
      <MathBlock tex={`${fmt(m, 1).replace(',', '{,}')} \\cdot 10^{${e}}`} />
      <p className="sci-dec">{dec}</p>
      <p className="small">{e >= 0 ? `Virgül ${e} basamak sağa kayar: sayı büyür.` : `Virgül ${-e} basamak sola kayar: sayı 1'den küçük olur.`} Bir basamak kaydırmak, 10 ile çarpmak ya da bölmek demektir.</p>
    </div>
  );
}

// ---------- Özdeşlik alan modeli ----------
export function IdentityArea() {
  const [a, setA] = useState(5); const [b, setB] = useState(2); const [mode, setMode] = useState<'kare' | 'fark'>('kare');
  const S = 200 / (mode === 'kare' ? a + b : a);
  return (
    <div className="tool">
      <div className="chips">{([['kare', '(a + b)²'], ['fark', 'a² − b²']] as const).map(([k, l]) => <button key={k} className={`chip ${mode === k ? 'on' : ''}`} onClick={() => setMode(k)}>{l}</button>)}</div>
      <label className="slider">a = <b>{a}</b><input type="range" min={2} max={9} value={a} onChange={(e) => setA(+e.target.value)} /></label>
      <label className="slider">b = <b>{b}</b><input type="range" min={1} max={Math.max(1, a - 1)} value={Math.min(b, a - 1)} onChange={(e) => setB(+e.target.value)} /></label>
      {mode === 'kare' ? (
        <>
          <svg viewBox="0 0 220 220" className="tool-svg" role="img" aria-label="(a+b) kenarlı karenin dört parçası">
            <rect x={10} y={10} width={a * S} height={a * S} className="sq" /><text x={10 + a * S / 2} y={14 + a * S / 2} textAnchor="middle" className="svg-label">a²</text>
            <rect x={10 + a * S} y={10} width={b * S} height={a * S} className="sq alt" /><text x={10 + a * S + b * S / 2} y={14 + a * S / 2} textAnchor="middle" className="svg-small">ab</text>
            <rect x={10} y={10 + a * S} width={a * S} height={b * S} className="sq alt" /><text x={10 + a * S / 2} y={14 + a * S + b * S / 2} textAnchor="middle" className="svg-small">ab</text>
            <rect x={10 + a * S} y={10 + a * S} width={b * S} height={b * S} className="sq perfect" /><text x={10 + a * S + b * S / 2} y={14 + a * S + b * S / 2} textAnchor="middle" className="svg-small">b²</text>
          </svg>
          <MathBlock tex={`(${a}+${b})^2 = ${(a + b) ** 2} \\quad = \\quad ${a}^2 + 2\\cdot${a}\\cdot${b} + ${b}^2 = ${a * a} + ${2 * a * b} + ${b * b}`} />
          <p className="small">Büyük karenin içinde <b>iki tane</b> ab dikdörtgeni var. Bu yüzden (a + b)² ≠ a² + b²: ortadaki 2ab unutulursa alan eksik kalır.</p>
        </>
      ) : (
        <>
          <svg viewBox="0 0 220 220" className="tool-svg" role="img" aria-label="a kenarlı kareden b kenarlı kare çıkarılıyor">
            <rect x={10} y={10} width={a * S} height={a * S} className="sq" />
            <rect x={10 + (a - b) * S} y={10 + (a - b) * S} width={b * S} height={b * S} className="sq-ghost" />
            <line x1={10} x2={10 + (a - b) * S} y1={10 + (a - b) * S} y2={10 + (a - b) * S} className="tick" strokeDasharray="4 3" />
            <text x={10 + (a - b) * S / 2} y={14 + (a - b) * S / 2} textAnchor="middle" className="svg-small">(a−b)·a</text>
            <text x={10 + (a - b) * S / 2} y={14 + (a - b) * S + b * S / 2} textAnchor="middle" className="svg-small">(a−b)·b</text>
          </svg>
          <MathBlock tex={`${a}^2 - ${b}^2 = ${a * a - b * b} \\quad = \\quad (${a}-${b})(${a}+${b}) = ${a - b}\\cdot ${a + b}`} />
          <p className="small">Köşedeki küçük kareyi çıkar; kalan L şeklini ikiye kesip yan yana koyunca kenarları (a − b) ve (a + b) olan bir dikdörtgen olur.</p>
        </>
      )}
    </div>
  );
}

// ---------- Doğrusal grafik ve eğim ----------
export function LinearGraph() {
  const [m, setM] = useState(2); const [b, setB] = useState(1);
  const R = 6, W = 240, X = (x: number) => 10 + ((x + R) / (2 * R)) * (W - 20), Y = (y: number) => 10 + ((R - y) / (2 * R)) * (W - 20);
  const ticks = Array.from({ length: 2 * R + 1 }, (_, i) => i - R);
  return (
    <div className="tool">
      <label className="slider">Eğim m = <b>{fmt(m, 1)}</b><input type="range" min={-3} max={3} step={0.5} value={m} onChange={(e) => setM(+e.target.value)} /></label>
      <label className="slider">y eksenini kestiği yer = <b>{b}</b><input type="range" min={-5} max={5} value={b} onChange={(e) => setB(+e.target.value)} /></label>
      <MathBlock tex={`y = ${m === 1 ? '' : m === -1 ? '-' : fmt(m, 1).replace(',', '{,}')}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)}`} />
      <svg viewBox={`0 0 ${W} ${W}`} className="tool-svg" role="img" aria-label="Doğrunun grafiği">
        {ticks.map((t) => <g key={t}><line x1={X(t)} x2={X(t)} y1={10} y2={W - 10} className="gridline" /><line y1={Y(t)} y2={Y(t)} x1={10} x2={W - 10} className="gridline" /></g>)}
        <line x1={X(-R)} x2={X(R)} y1={Y(0)} y2={Y(0)} className="axis" /><line y1={Y(-R)} y2={Y(R)} x1={X(0)} x2={X(0)} className="axis" />
        <defs><clipPath id="lg-clip"><rect x={10} y={10} width={W - 20} height={W - 20} /></clipPath></defs>
        <line x1={X(-R)} y1={Y(m * -R + b)} x2={X(R)} y2={Y(m * R + b)} className="graph-line" clipPath="url(#lg-clip)" />
        {/* eğim üçgeni: x 0→1 */}
        <path d={`M${X(0)},${Y(b)} L${X(1)},${Y(b)} L${X(1)},${Y(m + b)}`} className="slope-tri" />
        <circle cx={X(0)} cy={Y(b)} r={4} className="pt" />
      </svg>
      <table className="mini"><tbody><tr><th>x</th>{[-2, -1, 0, 1, 2].map((x) => <td key={x}>{x}</td>)}</tr><tr><th>y</th>{[-2, -1, 0, 1, 2].map((x) => <td key={x}>{fmt(m * x + b, 1)}</td>)}</tr></tbody></table>
      <p className="small">x bir artınca y <b>{fmt(m, 1)}</b> {m >= 0 ? 'artıyor' : 'azalıyor'}: eğim = dikey değişim ÷ yatay değişim. {m === 0 ? 'Eğim 0: yatay doğru.' : m > 0 ? 'Pozitif eğim: soldan sağa yükselir.' : 'Negatif eğim: soldan sağa alçalır.'}</p>
    </div>
  );
}

// ---------- Pisagor ----------
export function Pythagoras() {
  const [a, setA] = useState(3); const [b, setB] = useState(4);
  const c2 = a * a + b * b; const cTex = nfToTex(parse(`√${c2}`));
  const S = 150 / Math.max(a + b, 1);
  const ox = 10 + b * S; const A = [ox, 30 + b * S], B = [ox + a * S, 30 + b * S], C = [ox, 30];
  return (
    <div className="tool">
      <label className="slider">a = <b>{a}</b><input type="range" min={1} max={12} value={a} onChange={(e) => setA(+e.target.value)} /></label>
      <label className="slider">b = <b>{b}</b><input type="range" min={1} max={12} value={b} onChange={(e) => setB(+e.target.value)} /></label>
      <svg viewBox="0 0 260 260" className="tool-svg" role="img" aria-label="Dik üçgen ve kenarları üzerindeki kareler">
        <rect x={A[0]} y={A[1]} width={a * S} height={a * S} className="sq alt" />
        <rect x={C[0] - b * S} y={C[1]} width={b * S} height={b * S} className="sq" />
        <polygon points={`${A[0]},${A[1]} ${B[0]},${B[1]} ${C[0]},${C[1]}`} className="tri" />
        <text x={(A[0] + B[0]) / 2} y={A[1] + a * S / 2 + 4} textAnchor="middle" className="svg-small">a² = {a * a}</text>
        <text x={C[0] - b * S / 2} y={C[1] + b * S / 2 + 4} textAnchor="middle" className="svg-small">b² = {b * b}</text>
        <text x={(B[0] + C[0]) / 2 + 14} y={(B[1] + C[1]) / 2} className="svg-label">c</text>
        <rect x={A[0]} y={A[1] - 10} width={10} height={10} className="right-angle" />
      </svg>
      <MathBlock tex={`c^2 = a^2 + b^2 = ${a * a} + ${b * b} = ${c2} \\Rightarrow c = ${cTex}`} />
      <p className="small">Hipotenüs üzerindeki karenin alanı, diğer iki karenin alanları toplamına eşittir. {Number.isInteger(Math.sqrt(c2)) ? 'Bu üçlü bir Pisagor üçlüsü: üç kenar da doğal sayı.' : 'c bir doğal sayı değil; kareköklü olarak bırakılır.'}</p>
    </div>
  );
}

// ---------- Çark (olasılık) ----------
const COLORS = [['Mavi', 'var(--accent)'], ['Sarı', '#f2c14e'], ['Pembe', '#ef8fb2'], ['Yeşil', '#6cc59a']] as const;
export function Spinner() {
  const [counts, setCounts] = useState([3, 2, 1, 0]);
  const [results, setResults] = useState<number[]>([0, 0, 0, 0]);
  const n = counts.reduce((a, b) => a + b, 0);
  const slices = counts.flatMap((c, i) => Array(c).fill(i)) as number[];
  const spin = (k: number) => { if (!n) return; const r = [...results]; for (let i = 0; i < k; i++) r[slices[Math.floor(Math.random() * n)]]++; setResults(r); };
  const total = results.reduce((a, b) => a + b, 0);
  const R = 80, cx = 100, cy = 100;
  return (
    <div className="tool">
      <div className="row gap wrap">{COLORS.map(([name], i) => (
        <label key={name} className="small">{name}: <button className="btn small" onClick={() => { const c = [...counts]; c[i] = Math.max(0, c[i] - 1); setCounts(c); setResults([0, 0, 0, 0]); }}>−</button> {counts[i]} <button className="btn small" onClick={() => { const c = [...counts]; c[i] = Math.min(8, c[i] + 1); setCounts(c); setResults([0, 0, 0, 0]); }}>+</button></label>
      ))}</div>
      <svg viewBox="0 0 200 200" className="tool-svg" role="img" aria-label={`${n} eş dilimli çark`}>
        {slices.map((ci, i) => { const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2; const large = a1 - a0 > Math.PI ? 1 : 0;
          return n === 1 ? <circle key={i} cx={cx} cy={cy} r={R} fill={COLORS[ci][1]} /> : <path key={i} d={`M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`} fill={COLORS[ci][1]} stroke="var(--surface)" strokeWidth={2} />; })}
      </svg>
      <div className="actions"><button className="btn" onClick={() => spin(10)}>10 kez çevir</button><button className="btn" onClick={() => spin(100)}>100 kez</button><button className="btn" onClick={() => spin(1000)}>1000 kez</button><button className="btn ghost" onClick={() => setResults([0, 0, 0, 0])}>Sıfırla</button></div>
      <table className="mini"><thead><tr><th>Renk</th><th>Olasılık</th><th>Gelme oranı ({total} çevirme)</th></tr></thead>
        <tbody>{COLORS.map(([name], i) => counts[i] > 0 && <tr key={name}><td>{name}</td><td><Tex>{`$\\frac{${counts[i]}}{${n}}$ ≈ ${fmt(counts[i] / n)}`}</Tex></td><td>{total ? fmt(results[i] / total) : '—'}</td></tr>)}</tbody></table>
      <p className="small">Az çevirmede oranlar olasılıktan uzaklaşabilir; çevirme sayısı arttıkça olasılığa yaklaşır. Olasılık her zaman 0 ile 1 arasındadır ve tüm renklerin olasılıkları toplamı 1'dir.</p>
    </div>
  );
}
