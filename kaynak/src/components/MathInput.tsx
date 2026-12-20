import { useRef } from 'react';
import { rawToTex } from '../math/radical';
import { algToTex } from '../math/algebra';
import { MathBlock } from './Tex';

export function MathInput({ value, onChange, onEnter, disabled, label = 'Cevabın', unit, autoFocus, alg }: {
  value: string; onChange: (v: string) => void; onEnter?: () => void; disabled?: boolean; label?: string; unit?: string; autoFocus?: boolean; alg?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const insert = (s: string) => {
    const el = ref.current; if (!el) return onChange(value + s);
    const a = el.selectionStart ?? value.length, b = el.selectionEnd ?? value.length;
    const v = value.slice(0, a) + s + value.slice(b);
    onChange(v);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + s.length, a + s.length); });
  };
  const tex = value.trim() ? (alg ? algToTex(value) : rawToTex(value)) : '';
  return (
    <div className="math-input">
      <label className="mi-label">
        <span>{label}</span>
        <div className="mi-row">
          <input ref={ref} value={value} disabled={disabled} autoFocus={autoFocus} inputMode="text" autoComplete="off" autoCapitalize="off" spellCheck={false}
            placeholder={alg ? 'ör. (x+3)^2 ya da x²+6x+9' : 'ör. 4√3, 3/4, 2^-3 ya da 0,25'} onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') onEnter?.(); }} aria-describedby="mi-help" />
          {unit && <span className="mi-unit">{unit}</span>}
        </div>
      </label>
      {!disabled && (
        <div className="mi-keys" role="group" aria-label="Matematik tuşları">
          {(alg ? ['x', 'y', 'a', 'b', '^', '²', '(', ')', '-', '+'] : ['√', '(', ')', ',', '-', '+', '/', '^']).map((k) => <button type="button" key={k} className="key" onClick={() => insert(k)} aria-label={k === '√' ? 'karekök' : k}>{k}</button>)}
          <button type="button" className="key" onClick={() => onChange(value.slice(0, -1))} aria-label="sil">⌫</button>
        </div>
      )}
      <div id="mi-help" className="mi-preview" aria-live="polite">
        {value.trim() ? (tex ? <><span className="muted small">Böyle okudum:</span><MathBlock tex={tex} /></> : <span className="muted small">Henüz okunamadı — "kök" ya da √ tuşunu kullanabilirsin.</span>) : null}
      </div>
    </div>
  );
}
