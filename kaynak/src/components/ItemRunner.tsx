import { AiTutor } from '../screens/Cloud';
import { QuickRate } from '../feedback/FeedbackUI';
import { setCtx, clearItemCtx } from '../feedback/feedback';
import { Listen, MicButton } from '../voice/VoiceUI';
import { speak } from '../voice/speech';
import { useApp } from '../app';
import { subjectOf } from '../content';
import { useEffect } from 'react';
import { useMemo, useState } from 'react';
import type { Item, Option, ErrorType, FirstStepItem, DetectiveItem, InputItem, BetweenItem, OrderItem } from '../content/types';
import type { Attempt, Ctx } from '../engine/store';
import { checkAnswer, parse, nfEq, floorSqrt, rawToTex, evalNum } from '../math/radical';
import { errorTypeLabel } from '../content';
import { Tex, MathBlock } from './Tex';
import { MathInput } from './MathInput';
import { Figure } from './Figure';
import { checkAlg, algEquivalent } from '../math/algebra';

const HINT_LABELS = ['Neye dikkat etmeli?', 'Hangi kavram?', 'İlk adım için yön', 'İlk adımı göster', 'Tam çözüm ve gerekçesi'];
const CONF = [{ v: 1, t: 'Tahmin' }, { v: 2, t: 'Biraz eminim' }, { v: 3, t: 'Eminim' }] as const;

export interface RunnerProps {
  item: Item;
  ctx: Ctx;
  onDone: (a: Omit<Attempt, 't'>) => void;
  askConfidence?: boolean;
  allowNotLearned?: boolean;
  support?: 0 | 1 | 2; // ilk adım için iskele düzeyi
  doneLabel?: string;
}

type Feedback = { kind: 'ok' | 'warn' | 'bad' | 'info'; text: string; errorType?: ErrorType };

const praiseFor = (item: Item): string => {
  if (item.type === 'firststep') return 'Doğru başlangıcı seçtin.';
  if (item.type === 'detective') return 'Hatalı satırı buldun.';
  if (item.dims.includes('transfer')) return 'Kavramı yeni bir duruma taşıyabildin.';
  if (item.dims.includes('gerekce')) return 'Gerekçeye dayanarak karar verdin.';
  return 'Doğru. Kullandığın yol işe yaradı.';
};

export function ItemRunner({ item, ctx, onDone, askConfidence = true, allowNotLearned, support = 1, doneLabel = 'Devam' }: RunnerProps) {
  const [hint, setHint] = useState(0);
  const [conf, setConf] = useState<1 | 2 | 3 | null>(null);
  const [first, setFirst] = useState<null | { correct: boolean; errorType?: ErrorType; hint: number; simplestMissing?: boolean }>(null);
  const [solved, setSolved] = useState(false);
  const [fb, setFb] = useState<Feedback | null>(null);
  const [tries, setTries] = useState(0);
  const [reasonPick, setReasonPick] = useState<string | null>(null);
  const [thinking, setThinking] = useState('');
  const [selfErr, setSelfErr] = useState<ErrorType | null>(null);
  // tür bazlı durumlar
  const [input, setInput] = useState('');
  const [lo, setLo] = useState(''); const [hi, setHi] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>(() => (item.type === 'order' ? shuffle(item.values, item.id) : []));
  const [detLine, setDetLine] = useState<number | null>(null);
  const [detFound, setDetFound] = useState(false);
  const [detType, setDetType] = useState<ErrorType | null>(null);

  const { state: appState } = useApp();
  const subj = (() => { try { return subjectOf(item.skill); } catch { return undefined; } })();
  const lang: 'tr' | 'en' = subj === 'ingilizce' ? 'en' : 'tr';
  useEffect(() => {
    setCtx({ itemId: item.id, skill: item.skill, itemType: item.type, subject: subj, prompt: item.prompt.replace(/<[^>]+>/g, ' ').slice(0, 300) });
    if (appState.settings.autoRead) speak(item.prompt, { lang, rate: appState.settings.ttsRate });
    return () => clearItemCtx();
  }, [item.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const hidden = appState.adapt?.hidden?.includes(item.id);
  const hints = item.hints.filter(Boolean);
  const maxHint = hints.length + 1; // + tam çözüm

  const record = (correct: boolean, errorType?: ErrorType, simplestMissing?: boolean) => {
    if (!first) setFirst({ correct, errorType, hint: hint >= maxHint ? 5 : hint, simplestMissing });
    setTries((t) => t + 1);
    if (correct) setSolved(true);
  };

  const finish = (notLearned = false) => {
    const f = first ?? { correct: false, hint: hint >= maxHint ? 5 : hint };
    const reasonCorrect = item.reason && reasonPick ? !!item.reason.options.find((o) => o.id === reasonPick)?.correct : undefined;
    let errorType = f.errorType ?? (selfErr ?? undefined);
    if (f.correct && reasonCorrect === false) errorType = 'yanlisGerekce';
    onDone({ itemId: item.id, skill: item.skill, dims: item.dims, correct: notLearned ? false : f.correct, hint: notLearned ? 0 : f.hint, conf, errorType: notLearned ? undefined : errorType, notLearned, reasonCorrect, ctx, simplestMissing: f.simplestMissing });
  };

  // ---------- kontrol ----------
  const checkOption = (opts: Option[]) => {
    if (!picked) return;
    const o = opts.find((x) => x.id === picked)!;
    if (o.correct) {
      const others = opts.filter((x) => x.correct && x.id !== o.id);
      setFb({ kind: 'ok', text: (o.feedback ?? praiseFor(item)) + (others.length ? `<br><span class="muted">Başka bir doğru başlangıç da vardı: ${others.map((x) => x.text).join(' · ')}</span>` : '') });
      record(true);
    } else {
      setFb({ kind: 'bad', text: o.feedback ?? 'Bu seçenek değil. Seçtiğin yolun nereye götürdüğünü bir sayı üzerinde dene.', errorType: o.errorType });
      record(false, o.errorType);
    }
  };

  const checkInput = (it: InputItem) => {
    if (it.answerKind === 'text') {
      const norm = (x: string) => x.toLocaleLowerCase('tr-TR').replace(/[’'`]/g, "'").replace(/[.,!?;:"]/g, '').replace(/\s+/g, ' ').trim();
      const v = norm(input);
      if (!v) { setFb({ kind: 'info', text: 'Bir cevap yaz.' }); return; }
      if ([it.answer, ...(it.accept ?? [])].some((a) => norm(a) === v)) { setFb({ kind: 'ok', text: praiseFor(it) }); record(true); return; }
      const trap = it.traps?.find((t) => norm(t.answer) === v);
      if (trap) { setFb({ kind: 'bad', text: trap.feedback, errorType: trap.errorType }); record(false, trap.errorType); return; }
      setFb({ kind: 'bad', text: 'Beklenen cevap bu değil. Cümlenin anlamına ve dil bilgisi ipucuna (zaman, kişi, tekil/çoğul) yeniden bak.' });
      record(false); return;
    }
    if (it.answerKind === 'alg') {
      const r = checkAlg(input, it.answer, it.form);
      if (!r.ok && r.reason === 'parse') { setFb({ kind: 'info', text: `İfadeyi okuyamadım (${r.message}). Bu deneme sayılmadı. Üs için ^ ya da ² kullanabilirsin: x^2` }); return; }
      if (r.ok && !r.formOk) {
        setFb({ kind: 'warn', text: it.form === 'factored' ? 'İfade doğru ama <b>çarpanlarına ayrılmış</b> biçimde değil. Çarpım olarak yazabilir misin? (ör. (x−2)(x+2))' : 'İfade doğru ama parantezleri <b>açman</b> isteniyor.', errorType: 'eksik' });
        record(false, 'eksik', true); return;
      }
      if (r.ok) { setFb({ kind: 'ok', text: praiseFor(it) }); record(true); return; }
      const trap = it.traps?.find((t) => { try { return algEquivalent(t.answer, input); } catch { return false; } });
      if (trap) { setFb({ kind: 'bad', text: trap.feedback, errorType: trap.errorType }); record(false, trap.errorType); return; }
      setFb({ kind: 'bad', text: 'Bu ifade beklenen sonuca eşit değil. Kontrol için değişkene küçük bir sayı ver (ör. x = 2) ve iki tarafı ayrı ayrı hesapla.' });
      record(false); return;
    }
    const r = checkAnswer(input, it.answer);
    if (!r.ok && r.reason === 'parse') { setFb({ kind: 'info', text: `İfadeyi okuyamadım (${r.message}). Bu deneme sayılmadı.` }); return; }
    if (r.ok) {
      if (it.requireSimplest && !r.simplest) {
        setFb({ kind: 'warn', text: 'Değer doğru! Ama soru <b>en sade</b> biçimi istiyor. Kök içinde hâlâ tam kare bir çarpan var mı, ya da birleştirilebilecek terimler?', errorType: 'eksik' });
        record(false, 'eksik', true); return;
      }
      const extra = !r.simplest && !it.requireSimplest ? `<br><span class="muted">İstersen daha sade de yazabilirsin: $${rawToTex(it.answer)}$</span>` : '';
      setFb({ kind: 'ok', text: praiseFor(it) + extra }); record(true); return;
    }
    const trap = it.traps?.find((t) => { try { return nfEq(parse(t.answer), parse(input)); } catch { return false; } });
    if (trap) { setFb({ kind: 'bad', text: trap.feedback, errorType: trap.errorType }); record(false, trap.errorType); return; }
    setFb({ kind: 'bad', text: 'Bu değer beklenen sonuç değil. Cevabını kontrol etmenin bir yolu: karesini al ya da yaklaşık değerini hesapla, soruyla uyuşuyor mu? <br>Nasıl düşündüğünü aşağıya yazarsan hatanın nerede olduğunu birlikte bulabiliriz.' });
    record(false);
  };

  const checkBetween = (it: BetweenItem) => {
    const m = floorSqrt(it.radicand), L = parseInt(lo, 10), H = parseInt(hi, 10);
    if (isNaN(L) || isNaN(H)) { setFb({ kind: 'info', text: 'İki doğal sayıyı da yaz.' }); return; }
    if (L === m && H === m + 1) { setFb({ kind: 'ok', text: `${praiseFor(it)} $${m * m} < ${it.radicand} < ${(m + 1) ** 2}$` }); record(true); return; }
    if (L * L === it.radicand || H * H === it.radicand) { setFb({ kind: 'bad', text: 'Seçtiğin sayılardan birinin karesi tam olarak kök içine eşit mi? Bu sayı tam kare değil.', errorType: 'kontrolYok' }); record(false, 'kontrolYok'); return; }
    if (H !== L + 1) { setFb({ kind: 'bad', text: 'Soru <b>ardışık</b> iki doğal sayı istiyor (ör. 6 ve 7).', errorType: 'okuma' }); record(false, 'okuma'); return; }
    if (L * L < it.radicand && H * H > it.radicand) { setFb({ kind: 'ok', text: 'Doğru.' }); record(true); return; }
    if (L > 12 || H > 13) { setFb({ kind: 'bad', text: `Kök içindeki sayıyı mı yazdın? Soru karekökün değerini soruyor. Kontrol: $${L}^2 = ${L * L}$.`, errorType: 'kavramsal' }); record(false, 'kavramsal'); return; }
    setFb({ kind: 'bad', text: `Karelerini kontrol et: $${L}^2 = ${L * L}$ ve $${H}^2 = ${H * H}$. ${it.radicand} bu ikisinin arasında mı?`, errorType: 'kontrolYok' }); record(false, 'kontrolYok');
  };

  const checkOrder = (it: OrderItem) => {
    const ok = order.every((v, i) => v === it.values[i]);
    if (ok) { setFb({ kind: 'ok', text: praiseFor(it) }); record(true); return; }
    if (it.textual) {
      const firstWrong = order.findIndex((v, i) => v !== it.values[i]);
      setFb({ kind: 'bad', text: `Sıralamada en az bir yer karışmış. ${firstWrong >= 0 ? `${firstWrong + 1}. sıradan itibaren tekrar düşün: hangisi diğerinin <b>nedeni</b> ya da <b>ön koşulu</b>?` : ''}`, errorType: 'kavramsal' });
      record(false, 'kavramsal'); return;
    }
    const vals = order.map(evalNum); const badIdx = vals.findIndex((v, i) => i > 0 && v < vals[i - 1]);
    setFb({ kind: 'bad', text: `Sıralamada en az bir yer karışmış. ${badIdx > 0 ? `${badIdx}. ve ${badIdx + 1}. sırayı karşılaştır: ikisini de kök içine alırsan hangisi büyük?` : ''}`, errorType: 'kavramsal' });
    record(false, 'kavramsal');
  };

  const checkDetective = (it: DetectiveItem, line: number) => {
    setDetLine(line);
    if (line === it.wrongStep) { setDetFound(true); if (!first) setFirst({ correct: tries === 0, hint }); setFb({ kind: 'ok', text: 'Hatalı satırı buldun. Şimdi hatanın <b>türünü</b> seç.' }); return; }
    setTries((t) => t + 1);
    if (!first) setFirst({ correct: false, hint });
    setFb({ kind: 'warn', text: line < it.wrongStep ? `${line + 1}. satır doğru. Hata daha aşağıda.` : `${line + 1}. satırdaki işlem, kendisinden önceki satıra göre tutarlı mı? Hata daha yukarıda başlıyor.` });
  };

  const detTypeOptions = useMemo<ErrorType[]>(() => {
    if (item.type !== 'detective') return [];
    const pool: ErrorType[] = ['kavramsal', 'kuralYanlis', 'islem', 'isaret', 'okuma', 'eksik', 'yanlisGerekce'];
    const others = pool.filter((p) => p !== item.errorType);
    const pickN = shuffle(others, item.id).slice(0, 3);
    return shuffle([item.errorType, ...pickN], item.id + 'x');
  }, [item]);

  const canCheck = (() => {
    if (solved) return false;
    switch (item.type) {
      case 'mc': case 'firststep': return !!picked;
      case 'input': return !!input.trim();
      case 'between': return !!lo && !!hi;
      case 'order': return true;
      default: return false;
    }
  })();

  const onCheck = () => {
    if (!canCheck) return;
    switch (item.type) {
      case 'mc': case 'firststep': return checkOption(item.options);
      case 'input': return checkInput(item);
      case 'between': return checkBetween(item);
      case 'order': return checkOrder(item);
    }
  };

  const showSolution = hint >= maxHint;
  const reasonNeeded = solved && item.reason && !reasonPick;
  const detDone = item.type === 'detective' && detFound && detType;
  const finished = (item.type === 'detective' ? detDone : solved) || showSolution;

  return (
    <div className="item card">
      <div className="item-head">
        <span className="badge">{typeLabel(item)}</span>
        {item.difficulty > 1 && <span className="badge soft">{'●'.repeat(item.difficulty)}<span className="sr"> zorluk {item.difficulty}</span></span>}
        <Listen className="small-listen" lang={lang} text={() => [item.prompt, ...('options' in item && item.type === 'mc' ? item.options.map((o, i) => `${'ABCDE'[i]}: ${o.text}`) : [])].join('. ')} />
      </div>
      {hidden && <p className="feedback warn small">Bu soruda hata olduğunu bildirdin; kontrol ediliyor. İstersen yine de çözebilir ya da geçebilirsin.</p>}
      <Tex as="div" className="prompt">{item.prompt}</Tex>
      {item.figure && <Figure spec={item.figure} />}

      {item.type === 'firststep' && <Planner item={item} support={support} />}

      {/* ---- cevap alanı ---- */}
      {(item.type === 'mc' || item.type === 'firststep') && (
        <div className="options" role="radiogroup">
          {shuffle(item.options, item.id + 'o').map((o) => (
            <button key={o.id} role="radio" aria-checked={picked === o.id} disabled={solved}
              className={`option ${picked === o.id ? 'picked' : ''} ${solved && o.correct ? 'correct' : ''}`}
              onClick={() => { setPicked(o.id); if (fb?.kind === 'bad') setFb(null); }}>
              <Tex>{o.text}</Tex>
            </button>
          ))}
        </div>
      )}
      {item.type === 'order' && item.orderLabel && <p className="small muted">{item.orderLabel}</p>}
      {item.type === 'input' && item.answerKind === 'text' && (
        <input className="text-answer" aria-label="cevabın" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={input} disabled={solved}
          onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && onCheck()} placeholder="Cevabını yaz" />
      )}
      {item.type === 'input' && item.answerKind !== 'text' && <MathInput value={input} onChange={(v) => { setInput(v); }} onEnter={onCheck} disabled={solved} unit={item.unit} alg={item.answerKind === 'alg'} />}
      {item.type === 'between' && (
        <div className="between">
          <input aria-label="küçük sayı" inputMode="numeric" value={lo} disabled={solved} onChange={(e) => setLo(e.target.value.replace(/\D/g, ''))} />
          <Tex>{`$< \\sqrt{${item.radicand}} <$`}</Tex>
          <input aria-label="büyük sayı" inputMode="numeric" value={hi} disabled={solved} onChange={(e) => setHi(e.target.value.replace(/\D/g, ''))} onKeyDown={(e) => e.key === 'Enter' && onCheck()} />
        </div>
      )}
      {item.type === 'order' && (
        <ol className="order-list">
          {order.map((v, i) => (
            <li key={v}>
              {item.textual ? <Tex>{v}</Tex> : <Tex>{`$${rawToTex(v)}$`}</Tex>}
              <span className="order-btns">
                <button aria-label="yukarı taşı" disabled={i === 0 || solved} onClick={() => setOrder(move(order, i, i - 1))}>↑</button>
                <button aria-label="aşağı taşı" disabled={i === order.length - 1 || solved} onClick={() => setOrder(move(order, i, i + 1))}>↓</button>
              </span>
            </li>
          ))}
        </ol>
      )}
      {item.type === 'detective' && (
        <div className="det-steps">
          <p className="muted small">Hatanın başladığı satıra dokun.</p>
          {item.steps.map((s, i) => (
            <button key={i} className={`det-line ${detLine === i ? (i === item.wrongStep ? 'correct' : 'picked') : ''}`} disabled={detFound}
              onClick={() => checkDetective(item, i)}>
              <span className="line-no">{i + 1}</span><Tex>{s}</Tex>
            </button>
          ))}
          {detFound && !detType && (
            <div className="chips" role="group" aria-label="hata türü">
              {detTypeOptions.map((t) => (
                <button key={t} className="chip" onClick={() => { setDetType(t); setFb({ kind: t === item.errorType ? 'ok' : 'info', text: t === item.errorType ? 'Hata türünü de doğru belirledin.' : `Bunu ben "${errorTypeLabel[item.errorType]}" olarak görüyorum; açıklamaya bak, sence de öyle mi?` }); if (t !== item.errorType && first) setFirst({ ...first, errorType: 'kavramsal' }); }}>{errorTypeLabel[t]}</button>
              ))}
            </div>
          )}
          {detType && (
            <div className="explain">
              <Tex as="p">{item.explanation}</Tex>
              <p><b>Doğrusu:</b> <Tex>{item.fixed}</Tex></p>
            </div>
          )}
        </div>
      )}

      {/* ---- güven ---- */}
      {askConfidence && !solved && item.type !== 'detective' && !showSolution && (
        <div className="confidence">
          <span className="small muted">Cevabından ne kadar eminsin?</span>
          {CONF.map((c) => <button key={c.v} className={`chip ${conf === c.v ? 'on' : ''}`} aria-pressed={conf === c.v} onClick={() => setConf(c.v)}>{c.t}</button>)}
        </div>
      )}

      {/* ---- geri bildirim ---- */}
      {fb && <div className={`feedback ${fb.kind}`} role="status"><Tex>{fb.text}</Tex>{fb.errorType && fb.kind !== 'ok' && <div className="small muted">Olası hata türü: {errorTypeLabel[fb.errorType]}</div>}</div>}

      {fb?.kind === 'bad' && !fb.errorType && !solved && (
        <div className="thinking">
          <label className="small">Nasıl düşündün? (isteğe bağlı — yazmak kendi hatanı bulmana yardım eder)
            <textarea value={thinking} onChange={(e) => setThinking(e.target.value)} rows={2} />
          </label>
          <MicButton lang="tr" onAppend={(t) => setThinking((x) => (x ? x + ' ' : '') + t)} />
          <div className="chips small">
            <span className="muted">Sence hata hangi türden?</span>
            {(['kavramsal', 'kuralYanlis', 'islem', 'okuma', 'eksik'] as ErrorType[]).map((t) => <button key={t} className={`chip ${selfErr === t ? 'on' : ''}`} onClick={() => setSelfErr(t)}>{errorTypeLabel[t]}</button>)}
            <button className={`chip ${selfErr === null ? '' : ''}`} onClick={() => setSelfErr(null)}>Emin değilim</button>
          </div>
        </div>
      )}

      {tries > 0 && !solved && fb && (fb.kind === 'bad' || fb.kind === 'warn') && item.type !== 'firststep' && (
        <AiTutor prompt={item.prompt} solution={item.solution}
          studentAnswer={item.type === 'input' ? input : item.type === 'between' ? `${lo} ve ${hi}` : item.type === 'order' ? order.join(' < ') : item.type === 'mc' ? (item.options.find((o) => o.id === picked)?.text ?? '') : ''}
          thinking={thinking} />
      )}

      {reasonNeeded && item.reason && (
        <div className="reason">
          <p className="small"><b>Son bir şey:</b> <Tex>{item.reason.prompt}</Tex></p>
          <div className="options">{item.reason.options.map((o) => <button key={o.id} className="option" onClick={() => setReasonPick(o.id)}><Tex>{o.text}</Tex></button>)}</div>
        </div>
      )}
      {item.reason && reasonPick && (() => { const o = item.reason!.options.find((x) => x.id === reasonPick)!; return <div className={`feedback ${o.correct ? 'ok' : 'warn'}`}>{o.correct ? 'Gerekçen de sağlam.' : <>Cevabın doğru; ama bu gerekçe her zaman işe yaramaz. {o.feedback && <Tex>{o.feedback}</Tex>}</>}</div>; })()}

      {/* ---- ipuçları ---- */}
      {hint > 0 && (
        <div className="hints">
          {hints.slice(0, Math.min(hint, hints.length)).map((h, i) => <div key={i} className="hint"><span className="hint-lvl">{i + 1}. {HINT_LABELS[i]}</span><Tex>{h}</Tex></div>)}
          {showSolution && <div className="hint solution"><span className="hint-lvl">{HINT_LABELS[4]}</span><Tex>{item.solution}</Tex> <Listen lang={lang} text={item.solution} /></div>}
        </div>
      )}

      <div className="actions">
        {!finished && item.type !== 'detective' && <button className="btn primary" disabled={!canCheck} onClick={onCheck}>{tries > 0 ? 'Tekrar kontrol et' : 'Kontrol et'}</button>}
        {!finished && hint < maxHint && (
          <button className="btn ghost" onClick={() => setHint((h) => Math.min(maxHint, h + 1))}>
            {hint >= hints.length ? 'Tam çözümü göster' : `İpucu ${hint + 1}/${maxHint}`}
          </button>
        )}
        {!finished && hint < hints.length && hint > 0 && <button className="btn link" onClick={() => setHint(maxHint)}>Doğrudan tam açıklama</button>}
        {allowNotLearned && !first && <button className="btn link" onClick={() => finish(true)}>Bunu henüz öğrenmedim</button>}
        {(finished && !reasonNeeded) && <button className="btn primary" onClick={() => finish(false)}>{doneLabel} →</button>}
        {!finished && tries >= 2 && hint < maxHint && <button className="btn link" onClick={() => setHint(maxHint)}>Çözümü görüp devam et</button>}
      </div>
      {finished && <QuickRate itemId={item.id} />}
      <p className="small muted footnote">İpucu kullanmak puan kaybettirmez. Sadece hangi kısmı kendi başına, hangi kısmı destekle yaptığını görmemize yardım eder.</p>
    </div>
  );
}

function Planner({ item, support }: { item: FirstStepItem; support: 0 | 1 | 2 }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  if (support === 0) return <p className="small muted">Çözme — sadece ilk hamleni seç.</p>;
  const rows: [string, string, React.ReactNode][] = [
    ['given', 'Verilenler', <ul className="tight">{item.given.map((g, i) => <li key={i}><Tex>{g}</Tex></li>)}</ul>],
    ['asked', 'İstenen', <Tex>{item.asked}</Tex>],
    ...(item.noise?.length ? [['noise', 'Gereksiz bilgi', <ul className="tight">{item.noise.map((g, i) => <li key={i}><Tex>{g}</Tex></li>)}</ul>] as [string, string, React.ReactNode]] : []),
    ['concept', 'Köprü kavram', <Tex>{item.concept}</Tex>],
  ];
  return (
    <div className="planner">
      <p className="small"><b>Plan tablosu</b> {support === 2 ? '— önce kendin düşün, sonra aç ve karşılaştır.' : '— gerekirse aç.'}</p>
      {rows.map(([k, label, body]) => (
        <div key={k} className="plan-row">
          <button className="plan-toggle" aria-expanded={!!open[k]} onClick={() => setOpen({ ...open, [k]: !open[k] })}>{label} {open[k] ? '▴' : '▾'}</button>
          {open[k] && <div className="plan-body">{body}</div>}
        </div>
      ))}
    </div>
  );
}

const typeLabel = (i: Item) => ({ mc: 'Seç', input: 'Yaz', between: 'Arasında', order: 'Sırala', firststep: 'İlk adım', detective: 'Hata dedektifi' }[i.type]);
const move = <T,>(a: T[], i: number, j: number) => { const b = [...a]; [b[i], b[j]] = [b[j], b[i]]; return b; };
/** Tekrarlanabilir karıştırma (aynı soru hep aynı karışık sırada) — doğru sıradaysa bir kez daha karıştırır */
export function shuffle<T>(a: T[], seed: string): T[] {
  let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  if (b.length > 1 && b.every((x, i) => x === a[i])) [b[0], b[1]] = [b[1], b[0]];
  return b;
}
export { MathBlock };
