/** Özgün, sade çizgi sahneleri (manga panel estetiğinden ölçülü esinlenme; telifli karakter yok). */
export function Scene({ kind }: { kind: string }) {
  const common = { viewBox: '0 0 120 80', className: 'scene-svg', role: 'img' as const };
  switch (kind) {
    case 'rink': return <svg {...common} aria-label="buz pisti"><rect x="10" y="10" width="100" height="60" rx="4" className="s-line" /><path d="M20 60 C 45 20, 70 70, 100 22" className="s-accent" /><circle cx="100" cy="22" r="3" className="s-fill" /></svg>;
    case 'field': return <svg {...common} aria-label="padok"><rect x="18" y="12" width="56" height="56" className="s-line" />{[18, 32, 46, 60, 74].map((x) => <line key={x} x1={x} y1="8" x2={x} y2="72" className="s-thin" />)}<path d="M88 60 q8 -18 20 -10 l-4 14 z" className="s-fill" /></svg>;
    case 'desk': return <svg {...common} aria-label="manga sayfası">{[[10, 8], [44, 8], [78, 8], [10, 42], [44, 42], [78, 42]].map(([x, y], i) => <rect key={i} x={x} y={y} width="30" height="30" className={i === 4 ? 's-accent-box' : 's-line'} />)}</svg>;
    case 'think': return <svg {...common} aria-label="düşünce"><ellipse cx="70" cy="32" rx="38" ry="20" className="s-line" /><circle cx="30" cy="60" r="5" className="s-line" /><circle cx="20" cy="70" r="3" className="s-line" /><text x="70" y="37" textAnchor="middle" className="s-text">?</text></svg>;
    case 'aha': return <svg {...common} aria-label="fikir">{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={60 + Math.cos(a) * 14} y1={40 + Math.sin(a) * 14} x2={60 + Math.cos(a) * 32} y2={40 + Math.sin(a) * 32} className="s-accent" />; })}<text x="60" y="46" textAnchor="middle" className="s-text">√</text></svg>;
    case 'argue': return <svg {...common} aria-label="iki konuşma balonu"><rect x="6" y="10" width="48" height="28" rx="10" className="s-line" /><rect x="66" y="40" width="48" height="28" rx="10" className="s-accent-box" /><path d="M20 38 l-4 10 l12 -10" className="s-line" /><path d="M100 40 l4 -10 l-12 10" className="s-line" /></svg>;
    case 'party': return <svg {...common} aria-label="dans pistleri"><rect x="14" y="34" width="28" height="28" className="s-line" /><rect x="42" y="22" width="40" height="40" className="s-accent-box" /><path d="M14 70 H 82" className="s-accent" /></svg>;
    default: return <svg {...common} aria-hidden><rect x="10" y="10" width="100" height="60" className="s-line" /></svg>;
  }
}
