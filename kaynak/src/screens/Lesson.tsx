import { useState, useEffect } from 'react';
import { useApp } from '../app';
import { AiExplain } from './Cloud';
import { Listen } from '../voice/VoiceUI';
import { setCtx } from '../feedback/feedback';
import { Page } from '../components/Layout';
import { ItemRunner } from '../components/ItemRunner';
import { Tex } from '../components/Tex';
import { Tool, toolNames } from '../components/tools/Tools';
import { lessonById, whyById, skillById, lessons, lgsItems, units, unitOf, subjectById } from '../content';
import { nextIndependent, scheduleAfterLesson, shouldOfferAlternative, isUnlocked, masteryLabel, mastery } from '../engine/adaptive';
import type { Item, Lesson, Theme, WhyCard, AltExplanation, SubjectId } from '../content/types';
import type { Attempt } from '../engine/store';

const STEPS = [
  ['A', 'Merak'], ['B', 'Hatırla'], ['C', 'Keşfet'], ['D', 'Neden?'], ['E', 'Çözülmüş örnek'], ['F', 'Birlikte'],
  ['G', 'İlk adım'], ['H', 'Kendin'], ['I', 'Hata dedektifi'], ['J', 'Transfer'], ['K', 'Değerlendirme'],
] as const;
const BREAK_AFTER = new Set(['D', 'H']);
const LABEL: Record<string, string> = Object.fromEntries(STEPS.map(([k, l]) => [k, l]));
export const lessonKeys = (l: Lesson) => STEPS.map(([k]) => k as string).filter((k) => (k !== 'B' || l.recall.length > 0) && (k !== 'C' || !!l.explore) && (k !== 'F' || !!l.together));
export const THEMES: { id: Theme; label: string }[] = [
  { id: 'notr', label: 'Sade' }, { id: 'paten', label: 'Buz pateni' }, { id: 'binicilik', label: 'Binicilik' }, { id: 'manga', label: 'Manga' }, { id: 'arkadaslar', label: 'Arkadaşlar' },
];

export function LessonList({ subject }: { subject?: SubjectId }) {
  const { state, go } = useApp();
  return (
    <Page title={subject ? `${subjectById(subject).short} · dersler` : 'Birlikte öğrenelim'} sub="Her ders 5–10 dakikalık küçük parçalardan oluşur">
      {units.filter((u) => !subject || (u.subject ?? 'mat') === subject).map((u) => {
        const ls = lessons.filter((l) => unitOf(l.skill).id === u.id);
        if (!ls.length) return null;
        return (
          <section key={u.id}>
            <h3 className="section-title">{u.order}. {u.title} <span className="small muted">{u.code}</span></h3>
            {ls.map((l) => {
              const p = state.lessonProgress[l.id]; const sk = skillById(l.skill);
              const unlocked = isUnlocked(state, l.skill);
              return (
                <div key={l.id} className="card">
                  <div className="row between"><span className="badge">{sk.kazanim}</span><span className="small muted">{masteryLabel[mastery(state.attempts, l.skill)]}</span></div>
                  <h3>{l.title}</h3>
                  <p className="small muted">{l.minutes}{p ? ` · ${p.done ? 'tamamlandı' : `${LABEL[lessonKeys(l)[p.step]] ?? ''} adımında kaldın`}` : ''}</p>
                  {!unlocked && <p className="small">Önce <b>{sk.requires.filter((r) => !skillById(r).prerequisite).map((r) => skillById(r).short).join(', ')}</b> önerilir; yine de açabilirsin.</p>}
                  <button className={`btn ${unlocked ? 'primary' : ''}`} onClick={() => go({ name: 'lesson', id: l.id })}>{p?.done ? 'Yeniden aç' : p ? 'Devam et' : 'Başla'}</button>
                </div>
              );
            })}
          </section>
        );
      })}
      <div className="card soft"><p className="small">Her konunun diğer becerileri için "Neden?" kartları ve alıştırmalar <b>Konu haritam</b>'da.</p></div>
    </Page>
  );
}

export function LessonPlayer({ id }: { id: string }) {
  const { state, update, addAttempt, go } = useApp();
  const lesson = lessonById(id)!;
  const prog = state.lessonProgress[id] ?? { step: 0, done: false, altUsed: [] };
  const keys = lessonKeys(lesson);
  const H = keys.indexOf('H');
  const [step, setStepLocal] = useState(prog.done ? 0 : prog.step);
  const [sub, setSub] = useState(0);
  const [indHist, setIndHist] = useState<{ id: string; correct: boolean; hint: number }[]>([]);
  const [altOpen, setAltOpen] = useState(false);
  const [breakNote, setBreakNote] = useState(false);
  const [hard, setHard] = useState(() => state.diagnosticResult?.[lesson.skill] === 'guclu' || (state.adapt?.skill?.[lesson.skill] ?? 0) > 0);
  useEffect(() => { setCtx({ lessonId: lesson.id, skill: lesson.skill }); }, [lesson.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const indPool = [...lesson.independent, ...lgsItems.filter((i) => i.skill === lesson.skill && i.difficulty === 3)];

  const setStep = (n: number) => {
    setStepLocal(n); setSub(0); setAltOpen(false); setBreakNote(false);
    update((s) => { s.lastLesson = { id, t: Date.now() }; s.lessonProgress[id] = { ...(s.lessonProgress[id] ?? { altUsed: [], done: false }), step: Math.min(n, keys.length - 1), done: s.lessonProgress[id]?.done ?? false } as any; });
    try { window.scrollTo({ top: 0 }); } catch { /* */ }
  };
  const next = () => { setStep(step + 1); if (BREAK_AFTER.has(keys[step])) setBreakNote(true); };
  const record = (a: Omit<Attempt, 't'>) => addAttempt(a);
  const offerAlt = shouldOfferAlternative(state.attempts, lesson.skill);

  const seq = (items: Item[], ctx: 'lesson' = 'lesson') => {
    if (sub >= items.length) return <Continue onClick={next} />;
    const it = items[sub];
    return <ItemRunner key={it.id} item={it} ctx={ctx} onDone={(a) => { record(a); setSub(sub + 1); }} />;
  };

  let body: React.ReactNode = null;
  switch (keys[step]) {
    case 'A': body = <Hook lesson={lesson} onNext={next} />; break;
    case 'B': body = <><p className="muted">Yeni konuya geçmeden önce, dayandığı küçük bir bilgiyi yoklayalım.</p>{seq(lesson.recall)}</>; break;
    case 'C': body = <Explore lesson={lesson} onDone={(a) => record(a)} onNext={next} />; break;
    case 'D': body = <><WhyCardView card={whyById(lesson.rule.whyCard)!} /><div className="card soft"><b>Kısaca:</b> <Tex>{lesson.rule.summary}</Tex></div><Continue onClick={next} /></>; break;
    case 'E': body = <Worked lesson={lesson} onNext={next} />; break;
    case 'F': body = <Together lesson={lesson} onDone={record} onNext={next} />; break;
    case 'G': body = <><p className="muted">Bu bölümde soruyu çözmeyeceksin; sadece nereden başlayacağını seçeceksin.</p>{seq(lesson.firstStep)}</>; break;
    case 'H': {
      const it = nextIndependent(indPool, indHist, { hard });
      body = it ? (
        <>
          <p className="muted">{hard ? 'Zor mod: en zor sorulardan başlıyoruz. ' : ''}Soruların zorluğu cevaplarına göre ayarlanıyor. Yeterli kanıt toplandığında gereksiz tekrar yapmadan geçeceğiz. ({indHist.length + 1}. soru)</p>
          <ItemRunner key={it.id} item={it} ctx="lesson" onDone={(a) => { record(a); setIndHist([...indHist, { id: it.id, correct: a.correct, hint: a.hint }]); }} />
        </>
      ) : <div className="card"><p>{indHist.filter((h) => h.correct && h.hint === 0).length >= 2 ? 'Bu bölümde yeterli bağımsız çözüm gösterdin; tekrar gerekmiyor.' : 'Bu bölümdeki soruları bitirdin.'}</p><Continue onClick={next} /></div>;
      break;
    }
    case 'I': body = sub === 0 ? <ItemRunner key={lesson.detective.id} item={lesson.detective} ctx="lesson" askConfidence={false} onDone={(a) => { record(a); setSub(1); }} /> : <Continue onClick={next} />; break;
    case 'J': body = <><p className="muted">Aynı fikir, farklı bir kılıkta.</p>{seq(lesson.transfer)}</>; break;
    case 'K': body = <Reflect lesson={lesson} onSave={(r) => {
      update((s) => {
        s.reflections.push({ ...r, t: Date.now(), lessonId: id, shared: s.settings.shareReflections });
        s.selfBySkill[lesson.skill] = r.selfRating;
        s.lessonProgress[id] = { ...(s.lessonProgress[id] ?? { altUsed: [] }), step: keys.length - 1, done: true } as any;
        scheduleAfterLesson(s, lesson.skill);
      });
      go({ name: 'progress' });
    }} />; break;
  }

  return (
    <Page title={lesson.title} sub={`${skillById(lesson.skill).kazanim} · ${keys[step]}. ${LABEL[keys[step]]}`}>
      <nav className="stepper" aria-label="Ders adımları">
        {keys.map((k, i) => { const label = LABEL[k]; return (
          <button key={k} className={`step ${i === step ? 'cur' : ''} ${i < (prog.done ? 11 : prog.step) ? 'done' : ''}`} title={label} aria-current={i === step}
            onClick={() => (i <= Math.max(prog.step, step) || prog.done) && setStep(i)} disabled={!(i <= Math.max(prog.step, step) || prog.done)}>{k}</button>
        ); })}
      </nav>
      {step < H && <div className="banner soft small">Bu konu kolay mı geliyor? <button className="btn link" onClick={() => { setHard(true); setIndHist([]); setStep(H); }}>Zor sorularla kendini dene →</button> <span className="muted">(Zorlanırsan sorular kendiliğinden kolaylaşır; atladığın adımlara istediğin an dönebilirsin.)</span></div>}
      {breakNote && <div className="banner soft small" role="status">İyi bir mola noktası. İstersen şimdi ara verebilirsin; buradan devam edersin. <button className="btn link" onClick={() => go({ name: 'home' })}>Mola ver</button> <button className="btn link" onClick={() => setBreakNote(false)}>Devam</button></div>}
      {offerAlt && !altOpen && <div className="banner soft small">Son iki soru zorladı. Aynı şeyi tekrar etmek yerine <button className="btn link" onClick={() => setAltOpen(true)}>başka bir yoldan bakalım mı?</button></div>}
      {altOpen && <AltPanel lesson={lesson} onClose={() => setAltOpen(false)} />}
      {body}
      <div className="lesson-foot">
        <button className="btn ghost" onClick={() => setAltOpen(!altOpen)}>⟳ Bana farklı şekilde anlat</button>
        <button className="btn ghost" onClick={() => go({ name: 'home' })}>Mola ver</button>
      </div>
    </Page>
  );
}

const Continue = ({ onClick, label = 'Devam' }: { onClick: () => void; label?: string }) => <div className="actions"><button className="btn primary" onClick={onClick}>{label} →</button></div>;

function Hook({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  const { state, update } = useApp();
  const th = state.settings.storyTheme;
  const text = lesson.hook[th] ?? lesson.hook.notr;
  return (
    <div className="card hook">
      <div className="chips small" role="group" aria-label="Hikâye teması">
        <span className="muted">Tema:</span>
        {THEMES.map((t) => <button key={t.id} className={`chip ${th === t.id ? 'on' : ''}`} onClick={() => update((s) => { s.settings.storyTheme = t.id; })}>{t.label}</button>)}
      </div>
      <Tex as="p" className="hook-text">{text}</Tex>
      <p className="muted small">Hemen cevaplaman gerekmiyor. Sadece bir tahmin yap; dersin sonunda bu soruya döneceğiz.</p>
      <Continue onClick={onNext} label="Hadi bakalım" />
    </div>
  );
}

function Explore({ lesson, onDone, onNext }: { lesson: Lesson; onDone: (a: Omit<Attempt, 't'>) => void; onNext: () => void }) {
  const ex = lesson.explore!;
  const [checked, setChecked] = useState<boolean[]>(ex.tasks.map(() => false));
  const [done, setDone] = useState(false);
  return (
    <>
      <div className="card">
        <p>{ex.intro}</p>
        <Tool id={ex.tool} />
        <h4>Görevler</h4>
        <ul className="tasks">{ex.tasks.map((t, i) => (
          <li key={i}><label><input type="checkbox" checked={checked[i]} onChange={() => setChecked(checked.map((c, j) => (j === i ? !c : c)))} /> <Tex>{t}</Tex></label></li>
        ))}</ul>
      </div>
      {!done ? <ItemRunner key={ex.check.id} item={ex.check} ctx="lesson" onDone={(a) => { onDone(a); setDone(true); }} /> : <Continue onClick={onNext} />}
    </>
  );
}

const WHY_LABELS: Record<string, string[]> = {
  mat: ['Bu kurala neden ihtiyaç duyuyoruz?', 'Kuralın arkasındaki mantık ne?', 'Görsel olarak nasıl anlarız?', 'Basit sayılarla doğrulayalım', 'Hangi koşullarda geçerli?', 'Ne zaman kullanılamaz?', 'Hangi sorularda kullanacağımı nasıl fark ederim?', 'Yaygın yanlış anlamalar'],
  fen: ['Bu bilgiye neden ihtiyaç duyuyoruz?', 'Arkasındaki bilimsel mantık ne?', 'Gözünde nasıl canlandırırsın?', 'Bir deney ya da örnekle sınayalım', 'Hangi koşullarda geçerli?', 'Nerede geçerli değil, nerede yanılırız?', 'Soruda bunu nasıl fark ederim?', 'Yaygın yanlış anlamalar'],
  turkce: ['Bu kurala neden ihtiyaç duyuyoruz?', 'Dilin arkasındaki mantık ne?', 'Nasıl gözünde canlandırırsın?', 'Bir örnekle sınayalım', 'Hangi durumlarda geçerli?', 'Nerede karıştırırız?', 'Soruda bunu nasıl fark ederim?', 'Yaygın yanlış anlamalar'],
  inkilap: ['Bu gelişmeye neden ihtiyaç duyuldu?', 'Neden–sonuç zinciri', 'Gözünde canlandır', 'Bir kanıtla sınayalım', 'Hangi koşullarda gerçekleşti?', 'Nerede karıştırırız?', 'Soruda bunu nasıl fark ederim?', 'Yaygın yanlış anlamalar'],
  din: ['Bu kavram neden önemli?', 'Arkasındaki anlam ve gerekçe', 'Günlük hayattan bir sahne', 'Bir örnekle düşünelim', 'Hangi durumlarla ilgili?', 'Nerede karıştırırız?', 'Soruda bunu nasıl fark ederim?', 'Yaygın yanlış anlamalar'],
  ingilizce: ['Bunu neden kullanırız?', 'Dilin mantığı: nasıl kurulur?', 'Gözünde canlandır', 'Bir örnekle sınayalım', 'Hangi durumlarda kullanılır?', 'Ne zaman kullanılmaz?', 'Soruda nasıl fark ederim?', 'Yaygın hatalar'],
};

export function WhyCardView({ card, compact }: { card: WhyCard; compact?: boolean }) {
  const [open, setOpen] = useState<number | null>(compact ? null : 1);
  const L = WHY_LABELS[card.subject ?? 'mat'] ?? WHY_LABELS.mat;
  const qs: [string, React.ReactNode][] = [
    [L[0], <Tex>{card.need}</Tex>],
    [L[1], <Tex>{card.logic}</Tex>],
    [L[2], <><Tex as="p">{card.visual}</Tex>{card.tool && <Tool id={card.tool} />}</>],
    [L[3], <Tex>{card.check}</Tex>],
    [L[4], <Tex>{card.when}</Tex>],
    [L[5], <Tex>{card.whenNot}</Tex>],
    [L[6], <Tex>{card.recognize}</Tex>],
    [L[7], <ul>{card.misconceptions.map((m, i) => <li key={i}><Tex>{m}</Tex></li>)}</ul>],
  ];
  return (
    <div className="card why">
      <div className="row between"><span className="badge">Neden kartı</span><Listen label="Kartı dinle" lang={card.subject === 'ingilizce' ? 'tr' : 'tr'} text={() => [card.title, card.rule, ...L.map((q, i) => `${q} ${[card.need, card.logic, card.visual, card.check, card.when, card.whenNot, card.recognize, card.misconceptions.join('. ')][i]}`)].join('. ')} /></div>
      <h3>{card.title}</h3>
      <div className="rule"><Tex>{card.rule}</Tex></div>
      {qs.map(([q, a], i) => (
        <div key={i} className="acc">
          <button className="acc-head" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}><span>{i + 1}. {q}</span><span>{open === i ? '−' : '+'}</span></button>
          {open === i && <div className="acc-body">{a}</div>}
        </div>
      ))}
    </div>
  );
}

function Worked({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  const [shown, setShown] = useState(1);
  const w = lesson.worked;
  return (
    <div className="card">
      <div className="row between"><span className="badge">Çözülmüş örnek</span><Listen label="Dinle" text={() => [w.problem, ...w.steps.slice(0, shown).map((s, i) => `${i + 1}. adım: ${s.do}. Neden? ${s.why}`)].join('. ')} /></div>
      <Tex as="p" className="prompt">{w.problem}</Tex>
      <ol className="worked">
        {w.steps.slice(0, shown).map((s, i) => (
          <li key={i}><Tex as="div">{s.do}</Tex><details><summary>Neden bu adım?</summary><Tex>{s.why}</Tex></details></li>
        ))}
      </ol>
      {shown < w.steps.length ? <button className="btn" onClick={() => setShown(shown + 1)}>Sonraki adım</button> : <><div className="feedback info"><Tex>{w.check}</Tex></div><Continue onClick={onNext} /></>}
    </div>
  );
}

function Together({ lesson, onDone, onNext }: { lesson: Lesson; onDone: (a: Omit<Attempt, 't'>) => void; onNext: () => void }) {
  const [pos, setPos] = useState(0);
  const tg = lesson.together!; const steps = tg.steps;
  return (
    <div className="card">
      <span className="badge">Birlikte çözelim</span>
      <Tex as="p" className="prompt">{tg.problem}</Tex>
      <ol className="worked">
        {steps.slice(0, pos + 1).map((s, i) => (
          <li key={i}>
            {'blank' in s ? (i < pos ? <span className="ok-text">✓ <Tex>{s.blank.solution}</Tex></span> : <ItemRunner key={s.blank.id} item={s.blank} ctx="lesson" askConfidence={false} onDone={(a) => { onDone(a); setPos(pos + 1); }} doneLabel="Sonraki adım" />)
              : <><Tex as="div">{s.do}</Tex><span className="small muted"><Tex>{s.why}</Tex></span>{i === pos && pos < steps.length - 1 && <div><button className="btn small" onClick={() => setPos(pos + 1)}>Sonraki adım</button></div>}</>}
          </li>
        ))}
      </ol>
      {((pos === steps.length - 1 && !('blank' in steps[pos])) || pos >= steps.length) && <Continue onClick={onNext} />}
    </div>
  );
}

export function AltPanel({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const { state, update } = useApp();
  const used = state.lessonProgress[lesson.id]?.altUsed ?? [];
  const [cur, setCur] = useState<AltExplanation>(() => lesson.alternatives.find((a) => !used.includes(a.mode)) ?? lesson.alternatives[0]);
  const pick = (a: AltExplanation) => { setCur(a); update((s) => { const p = s.lessonProgress[lesson.id] ?? { step: 0, done: false, altUsed: [] }; if (!p.altUsed.includes(a.mode)) p.altUsed.push(a.mode); s.lessonProgress[lesson.id] = p; }); };
  return (
    <div className="card alt">
      <div className="row between"><span className="badge">Farklı bir yol</span><button className="btn icon" onClick={onClose} aria-label="Kapat">×</button></div>
      <div className="chips">{lesson.alternatives.map((a) => <button key={a.mode} className={`chip ${cur.mode === a.mode ? 'on' : ''}`} onClick={() => pick(a)}>{a.title}</button>)}</div>
      <h3>{cur.title}</h3>
      <Tex as="p">{cur.body}</Tex>
      {cur.tool && <><p className="small muted">Araç: {toolNames[cur.tool]}</p><Tool id={cur.tool} /></>}
      <AiExplain title={lesson.title} rule={whyById(lesson.rule.whyCard)?.rule ?? lesson.rule.summary} tried={lesson.alternatives.map((a) => a.title)} />
    </div>
  );
}

function Reflect({ lesson, onSave }: { lesson: Lesson; onSave: (r: { understood: string; confusing: string; firstMove: string; check: string; selfRating: number }) => void }) {
  const { state } = useApp();
  const [f, setF] = useState({ understood: '', confusing: '', firstMove: '', check: '', selfRating: 3 });
  const set = (k: keyof typeof f) => (e: any) => setF({ ...f, [k]: k === 'selfRating' ? +e.target.value : e.target.value });
  return (
    <div className="card">
      <h3>Kısa değerlendirme</h3>
      <p className="small muted">Bunlar senin notların. {state.settings.shareReflections ? 'Ayarlarda paylaşım açık: ebeveyn ekranında görünür.' : 'Ebeveyn ekranında görünmez (Ayarlar\'dan değiştirebilirsin).'}</p>
      <label className="field">Bugün neyi anladın?<textarea rows={2} value={f.understood} onChange={set('understood')} /></label>
      <label className="field">Hangi kısmı hâlâ karışık geliyor?<textarea rows={2} value={f.confusing} onChange={set('confusing')} /></label>
      <label className="field">Benzer bir soruyla karşılaşsan ilk ne yaparsın?<textarea rows={2} value={f.firstMove} onChange={set('firstMove')} /></label>
      <label className="field">Cevabını nasıl kontrol edersin?<textarea rows={2} value={f.check} onChange={set('check')} /></label>
      <label className="field">Bu konuda kendini nasıl hissediyorsun? <b>{['', 'Hiç oturmadı', 'Biraz', 'Orta', 'İyi', 'Çok iyi'][f.selfRating]}</b>
        <input type="range" min={1} max={5} value={f.selfRating} onChange={set('selfRating')} /></label>
      <p className="small muted">Dersin başındaki soru: <Tex>{lesson.hook[state.settings.storyTheme] ?? lesson.hook.notr}</Tex> — artık cevaplayabilir misin?</p>
      <div className="actions"><button className="btn primary" onClick={() => onSave(f)}>Kaydet ve bitir</button></div>
      <p className="small muted">Bu konu için ilk tekrar 1 gün sonra "Tekrar zamanı"nda görünecek.</p>
    </div>
  );
}
