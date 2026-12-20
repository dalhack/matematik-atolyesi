import { useMemo, useState } from 'react';
import { useApp } from '../app';
import { Page, Bar } from '../components/Layout';
import { ItemRunner } from '../components/ItemRunner';
import { Tex, MathBlock } from '../components/Tex';
import { workshop, detectives, lgsItems, stories, microLessons, errorTypeLabel, skillById, skills, whyById, lessons, allItems, units, subjects, subjectById, subjectOf } from '../content';
import type { SubjectId } from '../content/types';
import { firstStepSupport, recurringErrors, dueReviews, pickReviewItems, scheduleAfterReview, INTERVALS, DAY } from '../engine/adaptive';
import type { Attempt } from '../engine/store';
import type { Item, Story } from '../content/types';
import { WhyCardView, AltPanel, THEMES } from './Lesson';
import { Scene } from '../components/Scene';
import { AiStory } from './Cloud';

/** Sıradaki soruyu: henüz denenmemiş ya da en uzun süredir görülmemiş olanı seç */
function useQueue(pool: Item[]) {
  const { state } = useApp();
  return useMemo(() => {
    const last = (id: string) => Math.max(0, ...state.attempts.filter((a) => a.itemId === id).map((a) => a.t));
    const hidden = new Set(state.adapt?.hidden ?? []);
    return pool.filter((i) => !hidden.has(i.id)).sort((a, b) => last(a.id) - last(b.id) || a.difficulty - b.difficulty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool]);
}

export function Session({ pool, ctx, intro, support, askConfidence = true, size = 3, hardFirst }: { pool: Item[]; ctx: Attempt['ctx']; intro?: React.ReactNode; support?: 0 | 1 | 2; askConfidence?: boolean; size?: number; hardFirst?: boolean }) {
  const { addAttempt, go } = useApp();
  const sorted = useQueue(pool);
  const queue = (hardFirst ? [...sorted].sort((a, b) => b.difficulty - a.difficulty) : sorted).slice(0, size);
  const [i, setI] = useState(0);
  const [res, setRes] = useState<boolean[]>([]);
  if (i >= queue.length) return (
    <div className="card">
      <h3>Bu tur bitti</h3>
      <p>{res.filter(Boolean).length} / {res.length} soruda ilk denemede doğru başlangıç/cevap. {res.some((r) => !r) && 'Zorlandığın sorular bir sonraki turda farklı biçimde tekrar gelecek.'}</p>
      <div className="actions"><button className="btn primary" onClick={() => { setI(0); setRes([]); }}>Bir tur daha</button><button className="btn ghost" onClick={() => go({ name: 'home' })}>Ana sayfa</button></div>
    </div>
  );
  const it = queue[i];
  return (
    <>
      {intro}
      <p className="small muted">{i + 1} / {queue.length} · {skillById(it.skill).short}</p>
      <ItemRunner key={it.id + i} item={it} ctx={ctx} support={support} askConfidence={askConfidence} onDone={(a) => { addAttempt(a); setRes([...res, a.correct]); setI(i + 1); }} />
    </>
  );
}

export function FirstStepWorkshop() {
  const { state } = useApp();
  const fs = firstStepSupport(state.attempts);
  const lessonFs = lessons.flatMap((l) => l.firstStep);
  const pool = useMemo(() => [...workshop, ...lessonFs], []); // eslint-disable-line
  const supportText = ['Az destek: plan tablosu gizli', 'Orta destek: plan tablosu isteğe bağlı', 'Yüksek destek: plan tablosu açık'][fs.level];
  return (
    <Page title="İlk adımı bul" sub="Çözmek yok — sadece başlamak">
      <div className="card soft">
        <p>Her soruda kendine üç şey sor: <b>Ne verildi? Ne isteniyor? Hangi kavram ikisini bağlar?</b> Sonra ilk hamleni seç. Bazı sorularda birden fazla doğru başlangıç var.</p>
        <Bar label="Bağımsız doğru başlangıç" value={fs.rate} n={fs.n} />
        <p className="small muted">{supportText}. Doğru başlangıçları kendin buldukça destek azalır.</p>
      </div>
      <Session pool={pool} ctx="firststep" support={fs.level} size={4} />
    </Page>
  );
}

export function DetectiveScreen() {
  const { state } = useApp();
  const rec = recurringErrors(state.attempts);
  const [micro, setMicro] = useState<string | null>(null);
  const pool = useMemo(() => [...detectives, ...lessons.map((l) => l.detective)], []);
  const m = microLessons.find((x) => x.errorType === micro);
  return (
    <Page title="Hata dedektifi" sub="Önce hatanın yerini, sonra türünü bul">
      {rec.length > 0 && (
        <div className="card notice">
          <p><b>Senin için mini dersler:</b> son çalışmalarında tekrar eden hata türleri.</p>
          <div className="chips">{rec.map((r) => <button key={r} className={`chip ${micro === r ? 'on' : ''}`} onClick={() => setMicro(r)}>{errorTypeLabel[r]}</button>)}</div>
        </div>
      )}
      <details className="card soft"><summary>Tüm mini dersler</summary><div className="chips">{microLessons.map((x) => <button key={x.errorType} className="chip" onClick={() => setMicro(x.errorType)}>{x.title}</button>)}</div></details>
      {m && <MicroLessonView m={m} onClose={() => setMicro(null)} />}
      {!m && <Session pool={pool} ctx="detective" askConfidence={false} size={3} />}
    </Page>
  );
}

function MicroLessonView({ m, onClose }: { m: typeof microLessons[number]; onClose: () => void }) {
  const { addAttempt } = useApp();
  const [done, setDone] = useState(false);
  return (
    <>
      <div className="card"><span className="badge">Mini ders · {errorTypeLabel[m.errorType]}</span><h3>{m.title}</h3><Tex as="p">{m.body}</Tex><div className="feedback info"><b>İpucu:</b> <Tex>{m.tip}</Tex></div></div>
      {!done ? <ItemRunner item={m.practice} ctx="micro" onDone={(a) => { addAttempt(a); setDone(true); }} /> : <div className="actions"><button className="btn primary" onClick={onClose}>Dedektifliğe dön</button></div>}
    </>
  );
}

export function LGSScreen({ subject }: { subject?: SubjectId }) {
  const { go } = useApp();
  const [plan, setPlan] = useState({ v: '', i: '', s: '' });
  const [level, setLevel] = useState<'zor' | 'hepsi'>('zor');
  const sid = subject ?? 'mat';
  const base = useMemo(() => (sid === 'mat' ? lgsItems : allItems().filter((i) => subjectOf(i.skill) === sid && i.difficulty >= 2 && i.type !== 'firststep')), [sid]);
  const pool = useMemo(() => (level === 'zor' ? base.filter((i) => i.difficulty === 3) : base), [level, base]);
  const [planned, setPlanned] = useState(false);
  return (
    <Page title={`LGS hazırlığı · ${subjectById(sid).short}`} sub="Özgün, kazanım odaklı yeni nesil sorular">
      <div className="chips">{subjects.map((x) => <button key={x.id} className={`chip ${sid === x.id ? 'on' : ''}`} onClick={() => go({ name: 'lgs', subject: x.id })}>{x.short}</button>)}</div>
      <div className="card soft small">
        <p>Bu sorular MEB'in yayımladığı örnek soruların <b>tarzında</b> özgün olarak yazıldı (okuma-anlama, tablo, çok adım). Gerçek LGS soruları için MEBİ platformundaki resmî örnek kitapçıklara da bak.</p>
        <p>Önce 30 saniyelik bir plan yap: <b>Verilen – İstenen – İlk adım.</b> Plan yazmak zorunlu değil.</p>
      </div>
      <div className="chips"><span className="small muted">Seviye:</span>{([['zor', 'Zor (LGS seviyesi)'], ['hepsi', 'Karışık']] as const).map(([k, l]) => <button key={k} className={`chip ${level === k ? 'on' : ''}`} onClick={() => setLevel(k)}>{l}</button>)}</div>
      {!planned ? (
        <div className="card">
          <label className="field">Bu soruda ne verilmiş olabilir? (Soruyu gördükten sonra da doldurabilirsin)<input value={plan.v} onChange={(e) => setPlan({ ...plan, v: e.target.value })} /></label>
          <button className="btn primary" onClick={() => setPlanned(true)}>Soruları aç</button>
        </div>
      ) : <Session key={level + sid} pool={pool} ctx="lgs" size={4} intro={<details className="card soft"><summary>Plan notum</summary><label className="field">Verilen<input value={plan.v} onChange={(e) => setPlan({ ...plan, v: e.target.value })} /></label><label className="field">İstenen<input value={plan.i} onChange={(e) => setPlan({ ...plan, i: e.target.value })} /></label><label className="field">İlk adım<input value={plan.s} onChange={(e) => setPlan({ ...plan, s: e.target.value })} /></label></details>} />}
    </Page>
  );
}

export function ReviewScreen() {
  const { state, update, addAttempt } = useApp();
  const due = dueReviews(state);
  const scheduled = Object.entries(state.review);
  const [skill, setSkill] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [res, setRes] = useState<{ ok: boolean; hint: number }[]>([]);
  const items = useMemo(() => (skill ? pickReviewItems(state, skill, 3) : []), [skill]); // eslint-disable-line
  if (skill && i < items.length) {
    const it = items[i];
    return (
      <Page title={`Tekrar: ${skillById(skill).short}`} sub="Önce hatırlamaya çalış, sonra kontrol et">
        <p className="small muted">{i + 1} / {items.length}</p>
        <ItemRunner key={it.id} item={it} ctx="review" onDone={(a) => { addAttempt(a); const r = [...res, { ok: a.correct, hint: a.hint }]; setRes(r); setI(i + 1);
          if (i + 1 >= items.length) update((s) => scheduleAfterReview(s, skill, r.filter((x) => x.ok).length / r.length, r.reduce((p, x) => p + x.hint, 0) / r.length)); }} />
      </Page>
    );
  }
  if (skill) {
    const r = state.review[skill];
    return (
      <Page title="Tekrar tamam">
        <div className="card"><p>{res.filter((x) => x.ok).length} / {res.length} doğru.</p>
          <p>Bir sonraki tekrar: <b>{r ? new Date(r.due).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : '-'}</b> ({r ? INTERVALS[r.stage] : 1} gün sonra). {res.every((x) => x.ok) ? 'Rahat hatırladığın için aralık uzadı.' : 'Biraz zorlandığın için aralığı kısa tuttuk.'}</p>
          <button className="btn primary" onClick={() => { setSkill(null); setI(0); setRes([]); }}>Tamam</button></div>
      </Page>
    );
  }
  return (
    <Page title="Tekrar zamanı" sub="Başlangıç planı: 1, 3, 7 ve 14 gün — performansına göre uyarlanır">
      {!scheduled.length && <div className="card"><p>Henüz tekrar planı yok. Bir dersi bitirdiğinde ilk tekrar 1 gün sonraya planlanır.</p></div>}
      {scheduled.map(([sk, r]) => {
        const isDue = due.includes(sk); const days = Math.ceil((r.due - Date.now()) / DAY);
        return (
          <div key={sk} className={`card ${isDue ? 'notice' : ''}`}>
            <div className="row between"><b>{skillById(sk).short}</b><span className="small muted">{isDue ? 'Zamanı geldi' : `${days} gün sonra`}</span></div>
            <p className="small muted">Tekrar sayısı: {r.history.length} · aralık: {INTERVALS[r.stage]} gün</p>
            <button className={`btn ${isDue ? 'primary' : 'ghost'}`} onClick={() => { setSkill(sk); setI(0); setRes([]); }}>{isDue ? 'Tekrar et' : 'Erkenden tekrar et'}</button>
          </div>
        );
      })}
    </Page>
  );
}

export function StoriesScreen() {
  const { state, update, addAttempt } = useApp();
  const th = state.settings.storyTheme;
  const [open, setOpen] = useState<Story | null>(null);
  const [done, setDone] = useState(false);
  const list = [...stories].sort((a, b) => (a.theme === th ? -1 : b.theme === th ? 1 : 0));
  if (open) return (
    <Page title={open.title} sub={skillById(open.skill).short}>
      <div className="comic">
        {open.panels.map((p, i) => (
          <figure key={i} className="panel">
            <Scene kind={p.scene} />
            <figcaption>{p.text}</figcaption>
            {p.math && <MathBlock tex={p.math} />}
          </figure>
        ))}
      </div>
      {!done ? <ItemRunner item={open.question} ctx="story" onDone={(a) => { addAttempt(a); setDone(true); }} /> : <div className="actions"><button className="btn primary" onClick={() => { setOpen(null); setDone(false); }}>Hikâyelere dön</button></div>}
    </Page>
  );
  return (
    <Page title="Manga ve hikâye modu" sub="Özgün karakterler, kısa sahneler">
      <div className="chips">{THEMES.map((t) => <button key={t.id} className={`chip ${th === t.id ? 'on' : ''}`} onClick={() => update((s) => { s.settings.storyTheme = t.id; })}>{t.label}</button>)}</div>
      <p className="small muted">Seçtiğin tema, derslerin giriş sorularında da kullanılır.</p>
      {list.map((s) => (
        <button key={s.id} className="card clickable story-card" onClick={() => setOpen(s)}>
          <Scene kind={s.panels[0].scene} />
          <span><b>{s.title}</b><br /><span className="small muted">{THEMES.find((t) => t.id === s.theme)?.label} · {skillById(s.skill).short}</span></span>
        </button>
      ))}
    </Page>
  );
}

export function ExplainScreen({ skill }: { skill?: string }) {
  const [sk, setSk] = useState(skill ?? 'K1');
  const s = skillById(sk);
  const [uid, setUid] = useState(s.unit ?? 'karekok');
  const lesson = lessons.find((l) => l.skill === sk);
  const unitSkills = skills.filter((x) => (x.unit ?? 'karekok') === uid && (x.whyCards?.length || lessons.some((l) => l.skill === x.id)));
  return (
    <Page title="Bana farklı şekilde anlat" sub="Aynı açıklamanın kelimeleri değişmiş hâli değil — başka bir yol">
      <label className="field">Konu
        <select value={uid} onChange={(e) => { setUid(e.target.value); const first = skills.find((x) => (x.unit ?? 'karekok') === e.target.value && (x.whyCards?.length || lessons.some((l) => l.skill === x.id))); if (first) setSk(first.id); }}>
          {subjects.map((sb) => <optgroup key={sb.id} label={sb.short}>{units.filter((u) => (u.subject ?? 'mat') === sb.id).map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}</optgroup>)}
        </select>
      </label>
      <div className="chips">{unitSkills.map((x) => <button key={x.id} className={`chip ${x.id === sk ? 'on' : ''}`} onClick={() => setSk(x.id)}>{x.short}</button>)}</div>
      {lesson && <AltPanel key={lesson.id} lesson={lesson} onClose={() => undefined} />}
      {(s.whyCards ?? []).map((w) => <WhyCardView key={w} card={whyById(w)!} compact />)}
    </Page>
  );
}

export function SkillScreen({ id }: { id: string }) {
  const { go } = useApp();
  const s = skillById(id);
  const lesson = lessons.find((l) => l.skill === id);
  const pool = allItems().filter((i) => i.skill === id);
  return (
    <Page title={s.title} sub={`${s.kazanim}`}>
      <div className="card">
        <p><b>Kazanım:</b> {s.kazanimText}</p>
        {s.note && <Tex as="p" className="small muted">{s.note}</Tex>}
        {s.requires.length > 0 && <p className="small">Dayandığı konular: {s.requires.map((r) => <button key={r} className="chip" onClick={() => go({ name: 'skill', id: r })}>{skillById(r).short}</button>)}</p>}
        {lesson && <button className="btn primary" onClick={() => go({ name: 'lesson', id: lesson.id })}>Mikro derse git</button>}
      </div>
      {(s.whyCards ?? []).map((w) => <WhyCardView key={w} card={whyById(w)!} compact />)}
      <AiStory title={s.title} rule={s.whyCards?.[0] ? whyById(s.whyCards[0])!.rule : s.kazanimText} />
      {pool.length > 0 && <><h3 className="section-title">Alıştırma ({pool.length} soru havuzu)</h3><Session pool={pool} ctx="lesson" size={3} /></>}
    </Page>
  );
}
