import { useEffect, useRef, useState } from 'react';
import { useApp } from '../app';
import { speak, stopSpeaking, onSpeaking, ttsAvailable, dictationAvailable, startDictation } from './speech';

/** 🔊 Sesli dinle düğmesi */
export function Listen({ text, lang, label, className }: { text: string | (() => string); lang?: 'tr' | 'en'; label?: string; className?: string }) {
  const { state } = useApp();
  const [on, setOn] = useState(false);
  const mine = useRef(false);
  useEffect(() => onSpeaking((v) => { if (!v) { setOn(false); mine.current = false; } }), []);
  if (!ttsAvailable()) return null;
  const click = () => {
    if (on) { stopSpeaking(); return; }
    const t = typeof text === 'function' ? text() : text;
    if (speak(t, { lang, rate: state.settings.ttsRate ?? 1 })) { mine.current = true; setOn(true); }
  };
  return <button type="button" className={`btn listen ${on ? 'on' : ''} ${className ?? ''}`} onClick={click} aria-label={on ? 'Okumayı durdur' : 'Sesli dinle'}>{on ? '■ Durdur' : `🔊${label ? ' ' + label : ''}`}</button>;
}

/** 🎤 Konuşarak yaz: metin kutusuna yazdırır. Tarayıcı desteklemiyorsa klavyedeki mikrofonu önerir. */
export function MicButton({ onAppend, lang = 'tr' }: { onAppend: (t: string) => void; lang?: 'tr' | 'en' }) {
  const [rec, setRec] = useState(false);
  const [hint, setHint] = useState('');
  const [interim, setInterim] = useState('');
  const stopRef = useRef<() => void>(() => undefined);
  const lastFinal = useRef('');
  useEffect(() => () => stopRef.current(), []);
  const start = () => {
    if (!dictationAvailable()) { setHint('Bu cihazda klavyedeki 🎤 (dikte) tuşuna basarak konuşabilirsin.'); return; }
    stopSpeaking(); lastFinal.current = ''; setHint(''); setRec(true);
    stopRef.current = startDictation(lang, (fin, int) => {
      if (fin !== lastFinal.current) { onAppend(fin.slice(lastFinal.current.length).trim()); lastFinal.current = fin; }
      setInterim(int);
    }, (err) => { setRec(false); setInterim(''); if (err && err !== 'aborted' && err !== 'no-speech') setHint(err === 'not-allowed' ? 'Mikrofon izni verilmedi. Ayarlar > Safari > Mikrofon\'dan izin verebilir ya da klavyedeki 🎤 tuşunu kullanabilirsin.' : 'Ses anlaşılamadı; bir daha dene ya da klavyedeki 🎤 tuşunu kullan.'); });
  };
  return (
    <span className="mic-wrap">
      <button type="button" className={`btn mic ${rec ? 'on' : ''}`} onClick={() => (rec ? stopRef.current() : start())} aria-label={rec ? 'Dinlemeyi bitir' : 'Konuşarak yaz'}>{rec ? '● Dinliyorum… bitir' : '🎤 Konuş'}</button>
      {interim && <span className="small muted"> {interim}</span>}
      {hint && <span className="small muted mic-hint">{hint}</span>}
    </span>
  );
}
