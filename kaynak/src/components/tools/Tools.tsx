import { useMemo, useState } from 'react';
import type { ToolId } from '../../content/types';
import { primeFactors, splitSquare, isPerfectSquare, floorSqrt } from '../../math/radical';
import { MathBlock, Tex } from '../Tex';
import { EbobEkok, SciNotation, IdentityArea, LinearGraph, Pythagoras, Spinner } from './MoreTools';

const fmt = (x: number, d = 3) => x.toFixed(d).replace('.', ',').replace(/(,\d*?)0+$/, '$1').replace(/,$/, '');

// ---------------- Kare alanı ----------------
export function SquareArea({ initial = 10 }: { initial?: number }) {
  const [A, setA] = useState(initial);
  const side = Math.sqrt(A); const max = 100;
  const m = floorSqrt(A); const scale = Math.min(48, 230 / (m + 1)); const perfect = isPerfectSquare(A);
  const px = side * scale;
  return (
    <div className="tool">
      <label className="slider">Alan: <b>{A}</b> birimkare
        <input type="range" min={1} max={max} value={A} onChange={(e) => setA(+e.target.value)} aria-label="Karenin alanı" />
      </label>
      <svg viewBox="0 0 260 260" className="tool-svg" role="img" aria-label={`Alanı ${A} olan kare, kenarı yaklaşık ${fmt(side)}`}>
        {/* birim ızgara (tam kare kısmı) */}
        {Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (
          <rect key={`${i}-${j}`} x={10 + i * scale} y={250 - (j + 1) * scale} width={scale} height={scale} className="cell" />
        )))}
        <rect x={10} y={250 - px} width={px} height={px} className={perfect ? 'sq perfect' : 'sq'} />
        {!perfect && <rect x={10} y={250 - (m + 1) * scale} width={(m + 1) * scale} height={(m + 1) * scale} className="sq-ghost" />}
        <text x={10 + px / 2} y={244 - px} className="svg-label" textAnchor="middle">kenar ≈ {fmt(side, 2)}</text>
      </svg>
      <div className="tool-readout">
        {perfect ? <Tex>{`$\\sqrt{${A}} = ${side}$ — tam kare: kenar boyunca tam ${side} birim kare var.`}</Tex>
          : <Tex>{`$${m}^2 = ${m * m} < ${A} < ${(m + 1) ** 2} = ${m + 1}^2$, bu yüzden $${m} < \\sqrt{${A}} < ${m + 1}$ (≈ ${fmt(side, 2)}). Kesikli çizgi: bir sonraki tam kare.`}</Tex>}
      </div>
    </div>
  );
}

// ---------------- Sayı doğrusu ----------------
export function NumberLine({ initial = 20 }: { initial?: number }) {
  const [n, setN] = useState(initial); const [zoom, setZoom] = useState(false);
  const r = Math.sqrt(n), m = floorSqrt(n);
  const lo = zoom ? m : Math.max(0, m - 2), hi = zoom ? m + 1 : m + 3;
  const W = 300, X = (v: number) => 20 + ((v - lo) / (hi - lo)) * (W - 40);
  const ticks = zoom ? Array.from({ length: 11 }, (_, i) => m + i / 10) : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const tenth = Math.floor(r * 10) / 10;
  return (
    <div className="tool">
      <label className="slider">Kök içi: <b>{n}</b>
        <input type="range" min={2} max={150} value={n} onChange={(e) => setN(+e.target.value)} aria-label="Kök içindeki sayı" />
      </label>
      <div className="row gap"><button className="btn small" onClick={() => setZoom(!zoom)}>{zoom ? 'Uzaklaş' : `${m} ile ${m + 1} arasına yakınlaş`}</button></div>
      <svg viewBox={`0 0 ${W} 90`} className="tool-svg wide" role="img" aria-label={`Sayı doğrusu, kök ${n} yaklaşık ${fmt(r, 2)}`}>
        <line x1={10} x2={W - 10} y1={50} y2={50} className="axis" />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={44} y2={56} className="tick" />
            <text x={X(t)} y={72} textAnchor="middle" className="svg-small">{zoom ? fmt(t, 1) : t}</text>
            {!zoom && <text x={X(t)} y={86} textAnchor="middle" className="svg-tiny">({t * t})</text>}
          </g>
        ))}
        <circle cx={X(r)} cy={50} r={6} className="pt" />
        <text x={X(r)} y={32} textAnchor="middle" className="svg-label">√{n}</text>
      </svg>
      <div className="tool-readout">
        {isPerfectSquare(n) ? <Tex>{`$\\sqrt{${n}} = ${r}$ (tam kare)`}</Tex> : zoom ? (
          <Tex>{`$${fmt(tenth, 1)}^2 = ${fmt(tenth * tenth, 2)}$ ve $${fmt(tenth + 0.1, 1)}^2 = ${fmt((tenth + 0.1) ** 2, 2)}$. ${n} bu ikisinin arasında, yani $\\sqrt{${n}} \\approx ${fmt(r, 2)}$.`}</Tex>
        ) : <Tex>{`Parantez içindekiler tam karelerdir. $${m * m} < ${n} < ${(m + 1) ** 2}$ → $${m} < \\sqrt{${n}} < ${m + 1}$. Daha yakın olduğu doğal sayı: ${n - m * m < (m + 1) ** 2 - n ? m : m + 1}.`}</Tex>}
      </div>
    </div>
  );
}

// ---------------- Eş çiftler (kök dışına çıkarma) ----------------
const PRESETS = [12, 18, 20, 24, 27, 32, 45, 48, 50, 72, 75, 98, 180];
export function FactorPairs({ initial = 72 }: { initial?: number }) {
  const [n, setN] = useState(initial);
  const factors = useMemo(() => primeFactors(n), [n]);
  const [sel, setSel] = useState<number[]>([]);
  const [paired, setPaired] = useState<number[][]>([]);
  const used = new Set(paired.flat());
  const reset = (k: number) => { setN(k); setSel([]); setPaired([]); };
  const tap = (i: number) => {
    if (used.has(i)) return;
    const s = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i];
    if (s.length === 2) {
      if (factors[s[0]] === factors[s[1]]) { setPaired([...paired, s]); setSel([]); } else setSel([i]);
    } else setSel(s);
  };
  const outside = paired.reduce((p, pr) => p * factors[pr[0]], 1);
  const inside = factors.filter((_, i) => !used.has(i)).reduce((p, x) => p * x, 1);
  const { k, m } = splitSquare(n);
  const complete = outside === k && inside === m;
  return (
    <div className="tool">
      <div className="chips">{PRESETS.map((p) => <button key={p} className={`chip ${p === n ? 'on' : ''}`} onClick={() => reset(p)}>√{p}</button>)}</div>
      <p className="small muted">İki eş asal çarpana dokun: eş çift kökün dışına tek sayı olarak çıkar.</p>
      <div className="pairs-area">
        <div className="outside" aria-label="kök dışı">
          <span className="muted small">dışarı</span>
          {paired.map((p, i) => <span key={i} className="factor out">{factors[p[0]]}</span>)}
        </div>
        <div className="root-box" aria-label="kök içi">
          <span className="root-sign">√</span>
          {factors.map((f, i) => (
            <button key={i} className={`factor ${sel.includes(i) ? 'sel' : ''} ${used.has(i) ? 'gone' : ''}`} disabled={used.has(i)} onClick={() => tap(i)} aria-label={`çarpan ${f}`}>{f}</button>
          ))}
        </div>
      </div>
      <div className="tool-readout">
        <Tex>{`$\\sqrt{${n}} = \\sqrt{${factors.join('\\cdot ')}}$`}</Tex>
        {paired.length > 0 && <MathBlock tex={`\\sqrt{${n}} = ${outside === 1 ? '' : outside}${inside === 1 ? '' : `\\sqrt{${inside}}`}`} />}
        {complete ? <p className="ok-text">Eşi olmayan çarpan kalmadı → en sade hâl.</p> : paired.length > 0 && <p className="small muted">Hâlâ eşleşebilecek çarpan var mı?</p>}
        <button className="btn small ghost" onClick={() => { const pairs: number[][] = []; const left = factors.map((_, i) => i); const taken = new Set<number>(); left.forEach((i) => { if (taken.has(i)) return; const j = left.find((x) => x > i && !taken.has(x) && factors[x] === factors[i]); if (j !== undefined) { pairs.push([i, j]); taken.add(i); taken.add(j); } }); setPaired(pairs); setSel([]); }}>Bana göster</button>
      </div>
    </div>
  );
}

// ---------------- Karşı örnek: toplama ve çarpma ----------------
const SQ = [1, 4, 9, 16, 25, 36, 49, 64];
export function Counterexample() {
  const [a, setA] = useState(9); const [b, setB] = useState(16); const [op, setOp] = useState<'+' | '×'>('+');
  const ra = Math.sqrt(a), rb = Math.sqrt(b);
  const left = op === '+' ? Math.sqrt(a + b) : Math.sqrt(a * b);
  const right = op === '+' ? ra + rb : ra * rb;
  const same = Math.abs(left - right) < 1e-9;
  const S = Math.min(14, 160 / (ra + rb), 105 / left);
  return (
    <div className="tool">
      <div className="row gap wrap">
        <label>a = <select value={a} onChange={(e) => setA(+e.target.value)}>{SQ.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label>b = <select value={b} onChange={(e) => setB(+e.target.value)}>{SQ.map((x) => <option key={x}>{x}</option>)}</select></label>
        <div className="chips">{(['+', '×'] as const).map((o) => <button key={o} className={`chip ${op === o ? 'on' : ''}`} onClick={() => setOp(o)}>{o === '+' ? 'toplama' : 'çarpma'}</button>)}</div>
      </div>
      <div className="ce-grid">
        <div><MathBlock tex={`\\sqrt{${a}${op === '+' ? '+' : '\\cdot'}${b}} = \\sqrt{${op === '+' ? a + b : a * b}} ${Number.isInteger(left) ? '= ' + left : '\\approx ' + fmt(left, 2)}`} /></div>
        <div><MathBlock tex={`\\sqrt{${a}} ${op === '+' ? '+' : '\\cdot'} \\sqrt{${b}} = ${ra} ${op === '+' ? '+' : '\\cdot'} ${rb} = ${right}`} /></div>
      </div>
      {op === '+' && (
        <svg viewBox="0 0 300 120" className="tool-svg wide" role="img" aria-label="İki karenin kenarları toplamı ile alanları toplamına eşit tek karenin kenarı">
          <rect x={10} y={110 - ra * S} width={ra * S} height={ra * S} className="sq" />
          <rect x={10 + ra * S} y={110 - rb * S} width={rb * S} height={rb * S} className="sq alt" />
          <text x={10 + ((ra + rb) * S) / 2} y={118} textAnchor="middle" className="svg-tiny">kenarlar toplamı {ra + rb}</text>
          <rect x={180} y={110 - left * S} width={left * S} height={left * S} className="sq perfect" />
          <text x={180 + (left * S) / 2} y={118} textAnchor="middle" className="svg-tiny">alan {a + b} olan kare: kenar ≈ {fmt(left, 2)}</text>
        </svg>
      )}
      <p className={same ? 'ok-text' : 'warn-text'}>{same ? 'Eşit! Çarpmada kural her zaman çalışır.' : 'Eşit değil! Karekök toplamaya dağılmaz.'}</p>
    </div>
  );
}

// ---------------- Katsayıyı köke alma ----------------
export function CoefInside() {
  const [a, setA] = useState(3); const [b, setB] = useState(5);
  return (
    <div className="tool">
      <label className="slider">Dışarıdaki sayı: <b>{a}</b><input type="range" min={1} max={8} value={a} onChange={(e) => setA(+e.target.value)} /></label>
      <div className="chips">{[2, 3, 5, 6, 7, 10].map((x) => <button key={x} className={`chip ${x === b ? 'on' : ''}`} onClick={() => setB(x)}>√{x}</button>)}</div>
      <MathBlock tex={`${a}\\sqrt{${b}} = \\sqrt{${a}^2}\\cdot\\sqrt{${b}} = \\sqrt{${a * a}\\cdot ${b}} = \\sqrt{${a * a * b}}`} />
      <div className="pairs-area">
        <div className="outside"><span className="muted small">dışarı</span><span className="factor out">{a}</span></div>
        <div className="root-box"><span className="root-sign">√</span>{Array.from({ length: 2 }, (_, i) => <span key={i} className="factor sel">{a}</span>)}<span className="factor">{b}</span></div>
      </div>
      <p className="small">Dışarıdaki {a}, içeri <b>eşiyle birlikte</b> girer: {a}·{a} = {a * a}. Kontrol: <Tex>{`$${a}\\cdot ${fmt(Math.sqrt(b), 3)} \\approx ${fmt(a * Math.sqrt(b), 3)}$ ve $\\sqrt{${a * a * b}} \\approx ${fmt(Math.sqrt(a * a * b), 3)}$`}</Tex></p>
    </div>
  );
}

export function Tool({ id }: { id: ToolId }) {
  switch (id) {
    case 'squareArea': return <SquareArea />;
    case 'numberLine': return <NumberLine />;
    case 'factorPairs': return <FactorPairs />;
    case 'counterexample': return <Counterexample />;
    case 'coefInside': return <CoefInside />;
    case 'ebobEkok': return <EbobEkok />;
    case 'sciNotation': return <SciNotation />;
    case 'identityArea': return <IdentityArea />;
    case 'linearGraph': return <LinearGraph />;
    case 'pythagoras': return <Pythagoras />;
    case 'spinner': return <Spinner />;
  }
}
export const toolNames: Record<ToolId, string> = { squareArea: 'Kare alanı', numberLine: 'Sayı doğrusu', factorPairs: 'Eş çiftler', counterexample: 'Karşı örnek', coefInside: 'Katsayıyı köke al', ebobEkok: 'EBOB–EKOK tablosu', sciNotation: 'Bilimsel gösterim', identityArea: 'Özdeşlik alan modeli', linearGraph: 'Doğru ve eğim', pythagoras: 'Pisagor kareleri', spinner: 'Olasılık çarkı' };
