// Sesli okuma (cihazın kendi sesi: speechSynthesis) ve sesle yazdırma (SpeechRecognition).
// Hiçbir ses kaydı sunucuya gönderilmez; tanıma tarayıcının/cihazın kendi özelliğidir.

/** Matematik ve HTML içeren metni Türkçe okunabilir düz metne çevirir. */
export function toSpeech(src: string, lang: 'tr' | 'en' = 'tr'): string {
  const math = (m: string) => {
    let s = m;
    s = s.replace(/\\(dfrac|frac)\{([^{}]*)\}\{([^{}]*)\}/g, ' $2 bölü $3 ');
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, ' karekök $1 ');
    s = s.replace(/\\sqrt(\d+)/g, ' karekök $1 ');
    s = s.replace(/√\(?([^\s)+\-]*)\)?/g, ' karekök $1 ');
    s = s.replace(/\^\{?2\}?/g, ' kare ').replace(/\^\{?3\}?/g, ' küp ');
    s = s.replace(/\^\{?(-?[\w.,]+)\}?/g, ' üzeri $1 ');
    s = s.replace(/\\(cdot|times)/g, ' çarpı ').replace(/\\div/g, ' bölü ').replace(/\\pi/g, ' pi ');
    s = s.replace(/\\le(q)?/g, ' küçük eşittir ').replace(/\\ge(q)?/g, ' büyük eşittir ').replace(/\\neq/g, ' eşit değildir ');
    s = s.replace(/\{,\}/g, ',').replace(/\\(text|mathrm|mathbf)\{([^{}]*)\}/g, ' $2 ');
    s = s.replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}]/g, ' ');
    s = s.replace(/=/g, ' eşittir ').replace(/</g, ' küçüktür ').replace(/>/g, ' büyüktür ').replace(/≤/g, ' küçük eşittir ').replace(/≥/g, ' büyük eşittir ');
    s = s.replace(/(\d)\s*\+\s*/g, '$1 artı ').replace(/\s\+\s/g, ' artı ').replace(/(\w)\s*[−-]\s*(\w)/g, '$1 eksi $2').replace(/^[−-]/, 'eksi ').replace(/\*/g, ' çarpı ').replace(/\//g, ' bölü ');
    return s;
  };
  let t = src.replace(/<br\s*\/?>/gi, '. ').replace(/<\/(p|li|div|h\d)>/gi, '. ').replace(/<[^>]+>/g, ' ');
  t = t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  if (lang === 'tr') t = t.replace(/\$([^$]+)\$/g, (_, m) => math(m)); else t = t.replace(/\$([^$]+)\$/g, '$1');
  t = t.replace(/[→⇒]/g, lang === 'tr' ? ', yani ' : ', so ').replace(/[✓✗•▸·]/g, ' ').replace(/_{2,}/g, lang === 'tr' ? ' boşluk ' : ' blank ');
  return t.replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();
}

export const ttsAvailable = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
let current: SpeechSynthesisUtterance | null = null;
const listeners = new Set<(on: boolean) => void>();
export const onSpeaking = (f: (on: boolean) => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const emit = (on: boolean) => listeners.forEach((f) => f(on));

function pickVoice(lang: string) {
  const vs = window.speechSynthesis.getVoices();
  return vs.find((v) => v.lang.toLowerCase().startsWith(lang) && /premium|enhanced|yelda|samantha/i.test(v.name)) ?? vs.find((v) => v.lang.toLowerCase().startsWith(lang));
}

/** Metni sesli okur; parçalara bölerek uzun metinlerde iOS kesintisini önler. */
export function speak(text: string, opts: { lang?: 'tr' | 'en'; rate?: number } = {}) {
  if (!ttsAvailable()) return false;
  stopSpeaking();
  const lang = opts.lang ?? 'tr';
  const plain = toSpeech(text, lang);
  if (!plain) return false;
  const chunks = plain.match(/[^.!?]+[.!?]*/g)?.reduce<string[]>((acc, s) => { const last = acc[acc.length - 1]; if (last && (last + s).length < 220) acc[acc.length - 1] = last + s; else acc.push(s); return acc; }, []) ?? [plain];
  const voice = pickVoice(lang === 'tr' ? 'tr' : 'en');
  emit(true);
  chunks.forEach((c, i) => {
    const u = new SpeechSynthesisUtterance(c.trim());
    u.lang = lang === 'tr' ? 'tr-TR' : 'en-US'; if (voice) u.voice = voice;
    u.rate = opts.rate ?? 1;
    if (i === chunks.length - 1) { u.onend = () => emit(false); u.onerror = () => emit(false); }
    current = u; window.speechSynthesis.speak(u);
  });
  return true;
}
export function stopSpeaking() { if (ttsAvailable()) { window.speechSynthesis.cancel(); current = null; emit(false); } }
export const isSpeaking = () => !!current && ttsAvailable() && window.speechSynthesis.speaking;

// ---------- sesle yazdırma ----------
type SR = any;
export const dictationAvailable = () => typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
export function startDictation(lang: 'tr' | 'en', onText: (finalText: string, interim: string) => void, onEnd: (err?: string) => void): () => void {
  const C = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!C) { onEnd('yok'); return () => undefined; }
  const r: SR = new C();
  r.lang = lang === 'tr' ? 'tr-TR' : 'en-US'; r.interimResults = true; r.continuous = true;
  let finalText = '';
  r.onresult = (e: any) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) finalText += t + ' '; else interim += t; }
    onText(finalText.trim(), interim);
  };
  r.onerror = (e: any) => onEnd(e?.error ?? 'hata');
  r.onend = () => onEnd();
  try { r.start(); } catch { onEnd('başlatılamadı'); }
  return () => { try { r.stop(); } catch { /* */ } };
}
