import type { FigureSpec } from '../content/types';

const TONES = ['var(--accent)', '#f2c14e', '#ef8fb2', '#6cc59a'];
const fmt = (x: number) => (Math.round(x * 100) / 100).toString().replace('.', ',');

/** İçerikteki "figure" alanını SVG olarak çizer: sütun/çizgi/daire grafiği, koordinat düzlemi, geometrik cisim. */
export function Figure({ spec }: { spec: FigureSpec }) {
  switch (spec.kind) {
    case 'bar': case 'line': return <Chart spec={spec} />;
    case 'pie': return <Pie spec={spec} />;
    case 'coord': return <Coord spec={spec} />;
    case 'solid': return <Solid spec={spec} />;
  }
}

function Chart({ spec }: { spec: Extract<FigureSpec, { kind: 'bar' | 'line' }> }) {
  const W = 320, H = 200, L = 36, B = 30, T = 14, R = 10;
  const max = spec.yMax ?? Math.ceil(Math.max(...spec.series.flatMap((s) => s.values)) * 1.15);
  const step = niceStep(max);
  const n = spec.labels.length, gw = (W - L - R) / n;
  const Y = (v: number) => H - B - (v / max) * (H - B - T);
  return (
    <figure className="fig">
      {spec.title && <figcaption className="small"><b>{spec.title}</b></figcaption>}
      <svg viewBox={`0 0 ${W} ${H}`} className="fig-svg" role="img" aria-label={spec.title ?? 'grafik'}>
        {Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step).map((v) => (
          <g key={v}><line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} className="gridline" /><text x={L - 4} y={Y(v) + 3} textAnchor="end" className="svg-tiny">{v}</text></g>
        ))}
        <line x1={L} x2={L} y1={T} y2={H - B} className="axis" /><line x1={L} x2={W - R} y1={H - B} y2={H - B} className="axis" />
        {spec.labels.map((lb, i) => <text key={lb + i} x={L + gw * i + gw / 2} y={H - B + 14} textAnchor="middle" className="svg-tiny">{lb}</text>)}
        {spec.kind === 'bar' ? spec.series.map((s, si) => s.values.map((v, i) => {
          const bw = (gw * 0.7) / spec.series.length; const x = L + gw * i + gw * 0.15 + bw * si;
          return <g key={`${si}-${i}`}><rect x={x} y={Y(v)} width={bw - 2} height={H - B - Y(v)} fill={TONES[si % 4]} /><text x={x + bw / 2 - 1} y={Y(v) - 3} textAnchor="middle" className="svg-tiny">{fmt(v)}</text></g>;
        })) : spec.series.map((s, si) => (
          <g key={si}>
            <polyline points={s.values.map((v, i) => `${L + gw * i + gw / 2},${Y(v)}`).join(' ')} fill="none" stroke={TONES[si % 4]} strokeWidth={2.5} />
            {s.values.map((v, i) => <g key={i}><circle cx={L + gw * i + gw / 2} cy={Y(v)} r={3.5} fill={TONES[si % 4]} /><text x={L + gw * i + gw / 2} y={Y(v) - 6} textAnchor="middle" className="svg-tiny">{fmt(v)}</text></g>)}
          </g>
        ))}
        {spec.unit && <text x={4} y={10} className="svg-tiny">{spec.unit}</text>}
      </svg>
      {spec.series.length > 1 && <div className="legend small">{spec.series.map((s, i) => <span key={i}><i className="dot" style={{ background: TONES[i % 4], borderColor: TONES[i % 4] }} /> {s.name}</span>)}</div>}
    </figure>
  );
}
const niceStep = (max: number) => { const raw = max / 5; const p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s >= raw) ?? raw; };

function Pie({ spec }: { spec: Extract<FigureSpec, { kind: 'pie' }> }) {
  const total = spec.values.reduce((a, b) => a + b, 0);
  let acc = 0; const R = 70, cx = 90, cy = 85;
  return (
    <figure className="fig">
      {spec.title && <figcaption className="small"><b>{spec.title}</b></figcaption>}
      <svg viewBox="0 0 300 175" className="fig-svg" role="img" aria-label={spec.title ?? 'daire grafiği'}>
        {spec.values.map((v, i) => {
          const a0 = (acc / total) * 2 * Math.PI - Math.PI / 2; acc += v; const a1 = (acc / total) * 2 * Math.PI - Math.PI / 2;
          const large = a1 - a0 > Math.PI ? 1 : 0; const mid = (a0 + a1) / 2;
          return <g key={i}>
            <path d={`M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`} fill={TONES[i % 4]} stroke="var(--surface)" strokeWidth={2} />
            {spec.showPercent && <text x={cx + R * 0.6 * Math.cos(mid)} y={cy + R * 0.6 * Math.sin(mid) + 4} textAnchor="middle" className="svg-small">%{fmt((v / total) * 100)}</text>}
          </g>;
        })}
        {spec.labels.map((lb, i) => <g key={i}><rect x={185} y={30 + i * 22} width={12} height={12} fill={TONES[i % 4]} /><text x={203} y={40 + i * 22} className="svg-small">{lb}</text></g>)}
      </svg>
    </figure>
  );
}

function Coord({ spec }: { spec: Extract<FigureSpec, { kind: 'coord' }> }) {
  const [x0, x1, y0, y1] = spec.range; const grid = spec.grid !== false, axes = spec.axes !== false;
  const S = Math.min(300 / (x1 - x0), 260 / (y1 - y0)); const W = (x1 - x0) * S + 30, H = (y1 - y0) * S + 30;
  const X = (x: number) => 15 + (x - x0) * S, Y = (y: number) => 15 + (y1 - y) * S;
  const xs = Array.from({ length: x1 - x0 + 1 }, (_, i) => x0 + i), ys = Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i);
  return (
    <figure className="fig">
      <svg viewBox={`0 0 ${W} ${H}`} className="fig-svg" role="img" aria-label="koordinat düzlemi">
        {grid && xs.map((x) => <line key={'x' + x} x1={X(x)} x2={X(x)} y1={Y(y1)} y2={Y(y0)} className="gridline" />)}
        {grid && ys.map((y) => <line key={'y' + y} y1={Y(y)} y2={Y(y)} x1={X(x0)} x2={X(x1)} className="gridline" />)}
        {axes && x0 <= 0 && x1 >= 0 && <line x1={X(0)} x2={X(0)} y1={Y(y1)} y2={Y(y0)} className="axis" />}
        {axes && y0 <= 0 && y1 >= 0 && <line y1={Y(0)} y2={Y(0)} x1={X(x0)} x2={X(x1)} className="axis" />}
        {axes && xs.filter((x) => x !== 0 && (x1 - x0 <= 12 || x % 2 === 0)).map((x) => <text key={'tx' + x} x={X(x)} y={Y(0) + 11} textAnchor="middle" className="svg-tiny">{x}</text>)}
        {axes && ys.filter((y) => y !== 0 && (y1 - y0 <= 12 || y % 2 === 0)).map((y) => <text key={'ty' + y} x={X(0) - 4} y={Y(y) + 3} textAnchor="end" className="svg-tiny">{y}</text>)}
        {axes && <><text x={X(x1) - 4} y={Y(0) - 4} className="svg-small">x</text><text x={X(0) + 4} y={Y(y1) + 10} className="svg-small">y</text></>}
        {spec.polygons?.map((p, i) => <g key={'p' + i}>
          <polygon points={p.pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')} fill={TONES[{ a: 0, b: 1, c: 2 }[p.tone ?? 'a']]} fillOpacity={0.35} stroke={TONES[{ a: 0, b: 1, c: 2 }[p.tone ?? 'a']]} strokeWidth={2} strokeDasharray={p.dashed ? '5 4' : undefined} />
          {p.label && <text x={X(p.pts.reduce((s, q) => s + q[0], 0) / p.pts.length)} y={Y(p.pts.reduce((s, q) => s + q[1], 0) / p.pts.length) + 4} textAnchor="middle" className="svg-label">{p.label}</text>}
        </g>)}
        <defs><clipPath id={`cc-${x0}${x1}${y0}${y1}`}><rect x={X(x0)} y={Y(y1)} width={X(x1) - X(x0)} height={Y(y0) - Y(y1)} /></clipPath></defs>
        {spec.lines?.map((l, i) => <g key={'l' + i} clipPath={`url(#cc-${x0}${x1}${y0}${y1})`}><line x1={X(x0)} y1={Y(l.m * x0 + l.b)} x2={X(x1)} y2={Y(l.m * x1 + l.b)} className="graph-line" />{l.label && <text x={X(x1) - 4} y={Y(l.m * x1 + l.b) - 6} textAnchor="end" className="svg-small">{l.label}</text>}</g>)}
        {spec.segments?.map((sg, i) => <g key={'s' + i}><line x1={X(sg.a[0])} y1={Y(sg.a[1])} x2={X(sg.b[0])} y2={Y(sg.b[1])} className="seg" strokeDasharray={sg.dashed ? '5 4' : undefined} />{sg.label && <text x={(X(sg.a[0]) + X(sg.b[0])) / 2 + 6} y={(Y(sg.a[1]) + Y(sg.b[1])) / 2 - 4} className="svg-small">{sg.label}</text>}</g>)}
        {spec.points?.map((p, i) => <g key={'pt' + i}><circle cx={X(p.x)} cy={Y(p.y)} r={4} className="pt" />{p.label && <text x={X(p.x) + 6} y={Y(p.y) - 6} className="svg-label">{p.label}</text>}</g>)}
        {spec.labels?.map((t, i) => <text key={'lb' + i} x={X(t.x)} y={Y(t.y)} textAnchor="middle" className="svg-small">{t.text}</text>)}
      </svg>
    </figure>
  );
}

function Solid({ spec }: { spec: Extract<FigureSpec, { kind: 'solid' }> }) {
  const lb = spec.labels ?? {};
  const T = (x: number, y: number, k: string) => lb[k] ? <text x={x} y={y} className="svg-small" textAnchor="middle">{lb[k]}</text> : null;
  let body: React.ReactNode;
  switch (spec.shape) {
    case 'cylinder': body = <>
      <ellipse cx={100} cy={40} rx={55} ry={16} className="solid" />
      <path d="M45,40 V150 A55,16 0 0 0 155,150 V40" className="solid" />
      <path d="M45,150 A55,16 0 0 1 155,150" className="solid-hidden" />
      <line x1={100} y1={150} x2={155} y2={150} className="seg" />{T(127, 145, 'r')}
      <line x1={170} y1={40} x2={170} y2={150} className="seg" />{T(185, 98, 'h')}
    </>; break;
    case 'cone': body = <>
      <path d="M100,25 L45,150 A55,16 0 0 0 155,150 Z" className="solid" />
      <path d="M45,150 A55,16 0 0 1 155,150" className="solid-hidden" />
      <line x1={100} y1={25} x2={100} y2={150} className="solid-hidden" />{T(110, 95, 'h')}
      <line x1={100} y1={150} x2={155} y2={150} className="seg" />{T(127, 145, 'r')}
      {T(140, 85, 'l')}
    </>; break;
    case 'pyramid': body = <>
      <path d="M40,140 L130,140 L160,115 M40,140 L100,30 L130,140 M100,30 L160,115" className="solid" />
      <path d="M40,140 L70,115 L160,115 M70,115 L100,30" className="solid-hidden" />
      {T(85, 155, 'a')}{T(150, 135, 'b')}{T(115, 90, 'h')}
    </>; break;
    case 'triprism': body = <>
      <path d="M40,150 L140,150 L90,90 Z M40,150 L40,150 M90,90 L130,55 M140,150 L180,115 L130,55" className="solid" />
      <path d="M40,150 L80,115 L180,115 M80,115 L130,55" className="solid-hidden" />
      {T(90, 165, 'a')}{T(170, 140, 'h')}
    </>; break;
    default: { // prism / cube
      const w = spec.shape === 'cube' ? 90 : 120, h = 90, d = 40;
      body = <>
        <path d={`M30,${50 + d} h${w} v${h} h${-w} Z M30,${50 + d} l${d},${-d} h${w} l${-d},${d} M${30 + w},${50 + d + h} l${d},${-d} v${-h}`} className="solid" />
        <path d={`M30,${50 + d + h} l${d},${-d} h${w} M${30 + d},${50} v${h}`} className="solid-hidden" />
        {T(30 + w / 2, 50 + d + h + 16, 'a')}{T(30 + w + d / 2 + 12, 50 + d + h - 14, 'b')}{T(18, 50 + d + h / 2, 'h')}
      </>;
    }
  }
  return <figure className="fig"><svg viewBox="0 0 210 175" className="fig-svg small-fig" role="img" aria-label={spec.shape}>{body}</svg></figure>;
}
