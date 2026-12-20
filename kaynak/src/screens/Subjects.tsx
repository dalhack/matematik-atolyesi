import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../app';
import { Page } from '../components/Layout';
import { ItemRunner } from '../components/ItemRunner';
import { Tex } from '../components/Tex';
import { subjects, subjectById, unitsOf, skills, skillById, subjectOf, whyCards, lessons, pairs, unitOf, lgsItems, allItems } from '../content';
import type { SubjectId, Item, Pair } from '../content/types';
import { pickMix, pickDeneme, pickSubjectDiag, subjectProgress, DENEME_PLAN } from '../engine/mix';
import { mastery, masteryLabel } from '../engine/adaptive';
import { WhyCardView } from './Lesson';
import type { Attempt } from '../engine/store';

// ---------------- Ders kartları (ana sayfada) ----------------
export function SubjectGrid() {
  const { state, go } = useApp();
  return (
    <div className="subject-grid">
      {subjects.map((s) => {
        const p = subjectProgress(state, s.id);
        if (!p.total) return null;
        return (
          <button key={s.id} className="tile subject-tile" style={{ ['--sc' as any]: s.color }} onClick={() => go({ name: 'subject', id: s.id })}>
            <span className="subject-icon" aria-hidden>{s.icon}</span>
            <span className="tile-title">{s.short}</span>
            <span className="tile-desc">LGS'de {s.lgs} soru · {unitsOf(s.id).length} konu</span>
            <span className="unit-bar" aria-label={`${p.done} sağlam, ${p.prog} gelişiyor, toplam ${p.total} beceri`}><i style={{ width: `${(p.done / p.total) * 100}%` }} className="u-done" /><i style={{ width: `${(p.prog / p.total) * 100}%` }} className="u-prog" /></span>
          </button>
        );
      })}
    </div>
  );
}

// ---------------- Bir dersin ana sayfası ----------------
export function SubjectScreen({ id }: { id: SubjectId }) {
  const { state, go } = useApp();
  const s = subjectById(id);
  const us = unitsOf(id);
  const diagDone = state.subjectDiag.includes(id);
  const nLessons = lessons.filter((l) => subjectOf(l.skill) === id).length;
  const nPairs = pairs.filter((p: any) => us.some((u) => u.id === p.unit)).length;
  return (
    <Page title={s.title} sub={`LGS'de ${s.lgs} soru · ${us.length} konu · ${skills.filter((k) => subjectOf(k.id) === id).length} beceri`}>
      {!diagDone && (
        <div className="card highlight">
          <h3>Kısa keşif turu</h3>
          <p className="small">Not yok, süre yok. Her konudan bir kolay soru: neyi zaten bildiğini görüp gereksiz tekrarı atlarız. Bilmediğinde "Bunu henüz öğrenmedim" demen tamamen normal.</p>
          <button className="btn primary" onClick={() => go({ name: 'subjDiag', id })}>Keşfe başla</button>
        </div>
      )}
      <div className="tiles">
        <button className="tile" onClick={() => go({ name: 'mix', subject: id })}><span className="tile-icon" aria-hidden>✦</span><span className="tile-title">Karışık çalış</span><span className="tile-desc">Sana göre seçilmiş 8 soru</span></button>
        {nLessons > 0 && <button className="tile" onClick={() => go({ name: 'lessons', subject: id })}><span className="tile-icon" aria-hidden>✎</span><span className="tile-title">Birlikte öğrenelim</span><span className="tile-desc">{nLessons} adım adım ders</span></button>}
        <button className="tile" onClick={() => go({ name: 'map', subject: id })}><span className="tile-icon" aria-hidden>⌖</span><span className="tile-title">Konu haritam</span><span className="tile-desc">Hangi konu neye dayanıyor?</span></button>
        <button className="tile" onClick={() => go({ name: 'lgs', subject: id })}><span className="tile-icon" aria-hidden>◆</span><span className="tile-title">LGS tarzı sorular</span><span className="tile-desc">Yeni nesil, çok adımlı</span></button>
        {nPairs > 0 && <button className="tile" onClick={() => go({ name: 'match', subject: id })}><span className="tile-icon" aria-hidden>⇄</span><span className="tile-title">Kavram eşleştirme</span><span className="tile-desc">{nPairs} kavram çifti</span></button>}
        <button className="tile" onClick={() => go({ name: 'collection', subject: id })}><span className="tile-icon" aria-hidden>❖</span><span className="tile-title">Neden kartları</span><span className="tile-desc">Açtığın kartlar</span></button>
      </div>
      {id === 'mat' && !state.diagnosticDone && <button className="btn ghost" onClick={() => go({ name: 'diagnostic' })}>Kareköklü ifadeler ayrıntılı keşif turu</button>}
      <h3 className="section-title">Konular</h3>
      {us.map((u) => {
        const uk = skills.filter((k) => (k.unit ?? 'karekok') === u.id);
        return (
          <div key={u.id} className="card">
            <div className="row between"><b>{u.title}</b><span className="small muted">{u.code}</span></div>
            <div className="chips small">{uk.map((k) => { const m = mastery(state.attempts, k.id); return <button key={k.id} className={`chip m-${m}`} title={masteryLabel[m]} onClick={() => go({ name: 'skill', id: k.id })}>{k.short}</button>; })}</div>
          </div>
        );
      })}
    </Page>
  );
}

// ---------------- Günün karışığı ----------------
export function MixScreen({ subject }: { subject?: SubjectId }) {
  const { state, addAttempt, go } = useApp();
  const [round, setRound] = useState(0);
  const items = useMemo(() => pickMix(state, 8, subject), [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [res, setRes] = useState<Attempt[]>([]);
  const title = subject ? `${subjectById(subject).short} · karışık` : 'Günün karışığı';
  if (!items.length) return <Page title={title}><div className="card"><p>Bu derste şu an önerilecek soru kalmadı. Harika! LGS tarzı sorulara ya da başka bir derse geç.</p></div></Page>;
  if (i >= items.length) {
    const by = new Map<SubjectId, { ok: number; n: number }>();
    res.forEach((a) => { const s = subjectOf(a.skill); const v = by.get(s) ?? { ok: 0, n: 0 }; v.n++; if (a.correct && a.hint <= 2) v.ok++; by.set(s, v); });
    return (
      <Page title={title}>
        <div className="card">
          <h3>Tur bitti</h3>
          <ul className="status-list">{[...by.entries()].map(([s, v]) => <li key={s}><span>{subjectById(s).short}</span><span className="small muted">{v.ok}/{v.n} kendi başına</span></li>)}</ul>
          <p className="small muted">Zorlandığın sorular birkaç gün sonra farklı biçimde yeniden gelecek. Konuları karıştırarak çalışmak başta daha zor gelir ama daha kalıcıdır.</p>
          <div className="actions"><button className="btn primary" onClick={() => { setRound(round + 1); setI(0); setRes([]); }}>Bir tur daha</button><button className="btn ghost" onClick={() => go({ name: 'home' })}>Ana sayfa</button></div>
        </div>
      </Page>
    );
  }
  const it = items[i];
  const sid = subjectOf(it.skill);
  return (
    <Page title={title} sub={`${i + 1} / ${items.length}`}>
      <div className="mix-progress" aria-hidden>{items.map((x, k) => <i key={k} className={k < i ? (res[k]?.correct ? 'ok' : 'done') : k === i ? 'cur' : ''} style={{ ['--sc' as any]: subjectById(subjectOf(x.skill)).color }} />)}</div>
      <p className="small muted"><span className="subj-dot" style={{ background: subjectById(sid).color }} /> {subjectById(sid).short} · {skillById(it.skill).short}</p>
      <ItemRunner key={it.id + i} item={it} ctx="mix" onDone={(a) => { addAttempt(a); setRes([...res, { ...a, t: Date.now() }]); setI(i + 1); }} />
    </Page>
  );
}

// ---------------- Mini LGS denemesi ----------------
export function DenemeScreen() {
  const { state, addAttempt, go } = useApp();
  const [started, setStarted] = useState(false);
  const [watch, setWatch] = useState(false);
  const [round, setRound] = useState(0);
  const items = useMemo(() => pickDeneme(state), [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [res, setRes] = useState<Attempt[]>([]);
  const t0 = useRef(0); const [sec, setSec] = useState(0);
  useEffect(() => { if (!started || !watch) return; const h = setInterval(() => setSec(Math.round((Date.now() - t0.current) / 1000)), 1000); return () => clearInterval(h); }, [started, watch]);
  if (!started) return (
    <Page title="Mini LGS denemesi" sub="Gerçek sınavın ders ağırlıklarıyla 18 soru">
      <div className="card">
        <p>Türkçe {DENEME_PLAN.turkce}, Matematik {DENEME_PLAN.mat}, Fen {DENEME_PLAN.fen}, İnkılap {DENEME_PLAN.inkilap}, Din Kültürü {DENEME_PLAN.din}, İngilizce {DENEME_PLAN.ingilizce} soru. Puan yok, sıralama yok: sonunda her dersin <b>neresinde sağlam olduğunu</b> göreceksin.</p>
        <label className="check"><input type="checkbox" checked={watch} onChange={() => setWatch(!watch)} /> Kendim için süre tut (geri sayım değil, sadece ne kadar sürdüğünü gösterir)</label>
        <p className="small muted">İstediğin an bırakabilirsin; cevapladıkların kaydedilir.</p>
        <button className="btn primary" onClick={() => { t0.current = Date.now(); setStarted(true); }}>Başla</button>
      </div>
    </Page>
  );
  if (i >= items.length) {
    const by = new Map<SubjectId, { ok: number; n: number; skills: string[] }>();
    res.forEach((a) => { const s = subjectOf(a.skill); const v = by.get(s) ?? { ok: 0, n: 0, skills: [] }; v.n++; if (a.correct) v.ok++; else v.skills.push(a.skill); by.set(s, v); });
    return (
      <Page title="Deneme bitti" sub={watch ? `Süre: ${Math.floor(sec / 60)} dk ${sec % 60} sn` : undefined}>
        {[...by.entries()].map(([s, v]) => (
          <div key={s} className="card">
            <div className="row between"><b>{subjectById(s).short}</b><span className="small muted">{v.ok}/{v.n} ilk denemede doğru</span></div>
            {v.skills.length > 0 && <div className="chips small"><span className="muted">Bakılacak:</span>{[...new Set(v.skills)].map((k) => <button key={k} className="chip" onClick={() => go({ name: 'skill', id: k })}>{skillById(k).short}</button>)}</div>}
          </div>
        ))}
        <p className="small muted center">LGS'de yanlış cevaplar doğruları götürür (3 yanlış 1 doğruyu); emin olmadığında boş bırakmak bir strateji olabilir. Burada ise her deneme öğrenmedir.</p>
        <div className="actions"><button className="btn primary" onClick={() => { setRound(round + 1); setI(0); setRes([]); setStarted(false); setSec(0); }}>Yeni deneme</button><button className="btn ghost" onClick={() => go({ name: 'home' })}>Ana sayfa</button></div>
      </Page>
    );
  }
  const it = items[i];
  return (
    <Page title="Mini LGS denemesi" sub={`${i + 1} / ${items.length} · ${subjectById(subjectOf(it.skill)).short}${watch ? ` · ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : ''}`}>
      <ItemRunner key={it.id + i} item={it} ctx="deneme" askConfidence onDone={(a) => { addAttempt(a); setRes([...res, { ...a, t: Date.now() }]); setI(i + 1); }} />
      <button className="btn link" onClick={() => setI(items.length)}>Denemeyi burada bitir</button>
    </Page>
  );
}

// ---------------- Ders keşif turu ----------------
export function SubjectDiag({ id }: { id: SubjectId }) {
  const { addAttempt, update, go } = useApp();
  const items = useMemo(() => pickSubjectDiag(id), [id]);
  const [i, setI] = useState(0);
  const [res, setRes] = useState<Omit<Attempt, 't'>[]>([]);
  const finish = (all: Omit<Attempt, 't'>[]) => update((s) => {
    s.subjectDiag = [...new Set([...s.subjectDiag, id])];
    s.diagnosticResult = s.diagnosticResult ?? {};
    for (const a of all) s.diagnosticResult[a.skill] = a.correct && a.hint === 0 ? 'guclu' : a.correct ? 'gelisiyor' : 'baslanmadi';
  });
  if (i >= items.length) {
    const strong = res.filter((a) => a.correct && a.hint === 0).map((a) => a.skill);
    const start = res.filter((a) => !a.correct).map((a) => a.skill);
    return (
      <Page title="Keşif turu bitti" sub={subjectById(id).title}>
        <div className="card">
          {strong.length > 0 && <p><b>Zaten sağlam görünen:</b> {strong.map((k) => skillById(k).short).join(', ')}</p>}
          {start.length > 0 && <p><b>Birlikte başlayacağımız:</b> {start.map((k) => skillById(k).short).join(', ')}</p>}
          <p className="small muted">Bu bir not değil; sadece nereden başlayacağımızı gösteriyor. Her konuyu çalıştıkça bu görünüm değişecek.</p>
          <div className="actions"><button className="btn primary" onClick={() => go({ name: 'mix', subject: id })}>Karışık çalışmaya başla</button><button className="btn ghost" onClick={() => go({ name: 'subject', id })}>Derse dön</button></div>
        </div>
      </Page>
    );
  }
  const it = items[i];
  return (
    <Page title="Keşif turu" sub={`${subjectById(id).short} · ${i + 1} / ${items.length}`}>
      <ItemRunner key={it.id} item={it} ctx="diag" allowNotLearned askConfidence={false} onDone={(a) => { addAttempt(a); const r = [...res, a]; setRes(r); if (i + 1 >= items.length) finish(r); setI(i + 1); }} />
    </Page>
  );
}

// ---------------- Kavram eşleştirme ----------------
const shuffled = <T,>(a: T[]) => { const b = [...a]; for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return b; };
export function MatchScreen({ subject }: { subject?: SubjectId }) {
  const { state, update } = useApp();
  const [sid, setSid] = useState<SubjectId | undefined>(subject);
  const [uid, setUid] = useState<string>('hepsi');
  const avail = subjects.filter((s) => pairs.some((p: any) => unitsOf(s.id).some((u) => u.id === p.unit)));
  const pool = useMemo(() => (pairs as (Pair & { unit: string })[]).filter((p) => (!sid || unitsOf(sid).some((u) => u.id === p.unit)) && (uid === 'hepsi' || p.unit === uid)), [sid, uid]);
  const [round, setRound] = useState(0);
  const set = useMemo(() => shuffled(pool).slice(0, 5), [pool, round]);
  const right = useMemo(() => shuffled(set.map((_, k) => k)), [set]);
  const [left, setLeft] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [miss, setMiss] = useState<string>('');
  const [errors, setErrors] = useState(0);
  useEffect(() => { setDone([]); setLeft(null); setMiss(''); setErrors(0); }, [set]);
  const finished = set.length > 0 && done.length === set.length;
  useEffect(() => { if (finished) update((s) => { s.matchWins += 1; }); }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (k: number) => {
    if (left === null) return;
    if (k === left) { setDone([...done, k]); setLeft(null); setMiss(''); }
    else { setErrors(errors + 1); setMiss(`“${set[left].a}” ile “${set[k].b}” eşleşmiyor. Bir daha bak: hangisi bu kavramı tam olarak anlatıyor?`); setLeft(null); }
  };
  return (
    <Page title="Kavram eşleştirme" sub="Soldakine dokun, sonra sağdaki karşılığına">
      <div className="chips">{avail.map((s) => <button key={s.id} className={`chip ${sid === s.id ? 'on' : ''}`} onClick={() => { setSid(s.id); setUid('hepsi'); }}>{s.short}</button>)}</div>
      {sid && <select className="field" value={uid} onChange={(e) => setUid(e.target.value)}><option value="hepsi">Tüm konular</option>{unitsOf(sid).filter((u) => pairs.some((p: any) => p.unit === u.id)).map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}</select>}
      {set.length === 0 ? <p className="small muted">Bir ders seç.</p> : (
        <div className="match">
          <div className="match-col">{set.map((p, k) => <button key={k} disabled={done.includes(k)} className={`match-card ${left === k ? 'on' : ''} ${done.includes(k) ? 'ok' : ''}`} onClick={() => setLeft(k)}><Tex>{p.a}</Tex></button>)}</div>
          <div className="match-col">{right.map((k) => <button key={k} disabled={done.includes(k)} className={`match-card ${done.includes(k) ? 'ok' : ''}`} onClick={() => pick(k)}><Tex>{set[k].b}</Tex></button>)}</div>
        </div>
      )}
      {miss && <p className="feedback warn small">{miss}</p>}
      {finished && <div className="card"><p className="feedback ok">Hepsi eşleşti{errors === 0 ? ', hem de hiç karıştırmadan' : ''}!</p><p className="small muted">Toplam tamamladığın tur: {state.matchWins}</p><button className="btn primary" onClick={() => setRound(round + 1)}>Yeni tur</button></div>}
    </Page>
  );
}

// ---------------- Neden kartı koleksiyonu ----------------
export function CollectionScreen({ subject }: { subject?: SubjectId }) {
  const { state } = useApp();
  const [sid, setSid] = useState<SubjectId>(subject ?? 'mat');
  const [open, setOpen] = useState<string | null>(null);
  const cards = whyCards.filter((w) => (w.subject ?? 'mat') === sid);
  const owners = (wid: string) => skills.filter((s) => s.whyCards?.includes(wid) || lessons.some((l) => l.skill === s.id && l.rule.whyCard === wid));
  const unlocked = (wid: string) => owners(wid).some((s) => ['gelisiyor', 'ustalasti'].includes(mastery(state.attempts, s.id)) || state.diagnosticResult?.[s.id] === 'guclu' || lessons.some((l) => l.skill === s.id && state.lessonProgress[l.id]?.done));
  const n = cards.filter((c) => unlocked(c.id)).length;
  const card = open ? whyCards.find((w) => w.id === open) : undefined;
  return (
    <Page title="Neden kartlarım" sub={`${subjectById(sid).short}: ${n} / ${cards.length} kart açıldı`}>
      <div className="chips">{subjects.map((s) => <button key={s.id} className={`chip ${sid === s.id ? 'on' : ''}`} onClick={() => { setSid(s.id); setOpen(null); }}>{s.short}</button>)}</div>
      {card && <><WhyCardView card={card} /><button className="btn ghost" onClick={() => setOpen(null)}>Koleksiyona dön</button></>}
      {!card && <div className="collection">{cards.map((c) => {
        const u = unlocked(c.id);
        return <button key={c.id} className={`coll-card ${u ? 'open' : 'locked'}`} style={{ ['--sc' as any]: subjectById(sid).color }} onClick={() => setOpen(c.id)}>
          <span className="coll-title">{c.title}</span><span className="small">{u ? 'Açık' : 'Konuyu çalışınca açılır'}</span></button>;
      })}</div>}
      <p className="small muted">Bir kart, ilgili konuda geliştiğinde açılır. Kilitli kartları da okuyabilirsin; açılmaları sadece ilerlemeni gösterir.</p>
    </Page>
  );
}

export const _unused = { unitOf, lgsItems, allItems } as unknown as Item;
