import { useMemo, useState } from 'react';
import { useApp } from '../app';
import { Page, Bar } from '../components/Layout';
import { ItemRunner } from '../components/ItemRunner';
import { diagnostic, skillById, dimLabel, lessons } from '../content';
import { scoreDiagnostic, route, confidenceCalibration } from '../engine/adaptive';
import type { Attempt } from '../engine/store';

/** Uyarlanabilir keşif: bir bölümün iki sorusu da "bilmiyorum/yanlış" ise ona dayanan bölümler atlanır. */
export function Diagnostic() {
  const { state, update, go } = useApp();
  const [idx, setIdx] = useState(0);
  const [local, setLocal] = useState<Omit<Attempt, 't'>[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);

  const weak = (skill: string) => {
    const xs = local.filter((a) => a.skill === skill);
    return xs.length > 0 && xs.every((a) => a.notLearned || !a.correct);
  };
  // Bir sonraki uygun soru
  const nextIndex = (from: number, att: Omit<Attempt, 't'>[]) => {
    for (let i = from; i < diagnostic.length; i++) {
      const g = diagnostic[i].gate;
      const gateWeak = g && att.filter((a) => a.skill === g).length > 0 && att.filter((a) => a.skill === g).every((a) => a.notLearned || !a.correct);
      const sec = diagnostic[i].section;
      const prereqWeak = ['K2', 'K3', 'K4', 'K5', 'K7'].includes(sec) && (() => { const xs = att.filter((a) => a.skill === 'K1'); return xs.length > 0 && xs.every((a) => a.notLearned); })();
      if (!gateWeak && !prereqWeak) return i;
    }
    return -1;
  };

  const onDone = (a: Omit<Attempt, 't'>) => {
    const att = [...local, a];
    setLocal(att);
    const n = nextIndex(idx + 1, att);
    const skippedNow = diagnostic.slice(idx + 1, n === -1 ? undefined : n).map((d) => d.section);
    setSkipped((s) => [...s, ...skippedNow]);
    if (n === -1) {
      update((s) => {
        const now = Date.now();
        att.forEach((x, i) => s.attempts.push({ ...x, t: now + i }));
        s.diagnosticDone = true;
        s.diagnosticResult = scoreDiagnostic(att.map((x, i) => ({ ...x, t: now + i })));
      });
      go({ name: 'diagResult' });
    } else setIdx(n);
  };
  const cur = diagnostic[idx];
  const total = diagnostic.length;
  void weak; void skipped;
  return (
    <Page title="Keşif turu" sub="Süre yok · not yok · istediğin an çıkabilirsin">
      <div className="progress-dots" aria-label={`Soru ${idx + 1} / en fazla ${total}`}>
        {diagnostic.map((_, i) => <span key={i} className={i < idx ? 'done' : i === idx ? 'cur' : ''} />)}
      </div>
      <p className="small muted">{skillById(cur.item.skill).short} · Bilmiyorsan "Bunu henüz öğrenmedim" de; bu bir başarısızlık değil, rotanı belirler.</p>
      <ItemRunner key={cur.item.id} item={cur.item} ctx="diag" onDone={onDone} allowNotLearned doneLabel="Sonraki" />
    </Page>
  );
}

export function DiagResult() {
  const { state, go } = useApp();
  const res = state.diagnosticResult ?? {};
  const diagA = state.attempts.filter((a) => a.ctx === 'diag');
  const dims = useMemo(() => {
    const d = (k: keyof typeof dimLabel) => {
      const xs = diagA.filter((a) => a.dims.includes(k) && !a.notLearned).map((x) => (x.correct ? 1 : 0));
      if (k === 'gerekce') diagA.filter((a) => a.reasonCorrect !== undefined).forEach((a) => xs.push(a.reasonCorrect ? 1 : 0));
      return { v: xs.length ? xs.reduce((p: number, c) => p + c, 0) / xs.length : null, n: xs.length };
    };
    return (Object.keys(dimLabel) as (keyof typeof dimLabel)[]).map((k) => ({ k, label: dimLabel[k], ...d(k) }));
  }, [diagA]);
  const reason = diagA.filter((a) => a.reasonCorrect !== undefined);
  const rightButShaky = reason.filter((a) => a.correct && a.reasonCorrect === false).length;
  const cal = confidenceCalibration(diagA);
  const r = route(state);
  const firstLesson = r.find((x) => x.unlocked && x.hasLesson && x.status !== 'ustalasti');
  const label = { guclu: 'Sağlam görünüyor', gelisiyor: 'Gelişiyor', baslanmadi: 'Birlikte keşfedeceğiz' } as const;
  return (
    <Page title="Keşif turu bitti" sub="Bu bir karne değil, bir yol haritası">
      <div className="card">
        <h3>Konulara göre</h3>
        <ul className="status-list">
          {Object.entries(res).map(([k, v]) => <li key={k}><span>{skillById(k).short}</span><span className={`pill ${v}`}>{label[v]}</span></li>)}
        </ul>
        {Object.keys(res).length < 8 && <p className="small muted">Bazı konuları atladık; çünkü önce onların dayandığı temeli birlikte kuracağız.</p>}
      </div>
      <div className="card">
        <h3>Becerilere göre</h3>
        {dims.map((d) => <Bar key={d.k} label={d.label} value={d.v} n={d.n} />)}
        {rightButShaky > 0 && <p className="small">Bazı sorularda doğru cevaba vardın ama seçtiğin gerekçe her durumda işe yarayacak bir gerekçe değildi. "Neden?" kartları tam bunun için.</p>}
        {cal.emin.n > 0 && <p className="small">"Eminim" dediğin cevapların {Math.round((cal.emin.acc ?? 0) * 100)}%'i doğruydu{cal.tahmin.n ? `; "tahmin" dediklerinin ${Math.round((cal.tahmin.acc ?? 0) * 100)}%'i` : ''}.</p>}
        <p className="small muted">Başlangıçta kendine {state.selfRating0}/10 vermiştin. Bu puanı zamanla gerçek çalışmalarınla yan yana göreceğiz.</p>
      </div>
      <div className="card highlight">
        <h3>Önerilen başlangıç</h3>
        {firstLesson ? <><p>{lessons.find((l) => l.skill === firstLesson.skill)?.title}</p><button className="btn primary" onClick={() => go({ name: 'lesson', id: lessons.find((l) => l.skill === firstLesson.skill)!.id })}>Derse başla</button></>
          : <p>Temel konular sağlam görünüyor. Konu haritasından devam edebilirsin.</p>}
        <button className="btn ghost" onClick={() => go({ name: 'map' })}>Konu haritamı gör</button>
      </div>
    </Page>
  );
}
