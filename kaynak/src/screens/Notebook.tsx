import { useState } from 'react';
import { useApp } from '../app';
import { Page } from '../components/Layout';
import { ItemRunner } from '../components/ItemRunner';
import { Tex } from '../components/Tex';
import { Figure } from '../components/Figure';
import { notebook, skillById, errorTypeLabel, whyById, unitOf } from '../content';
import { weakPoints } from '../engine/adaptive';
import { WhyCardView } from './Lesson';
import { Listen } from '../voice/VoiceUI';
import type { NotebookEntry, PersonalCard, ErrorType } from '../content/types';

/** Hata defteri: sınav/denemelerde çözülemeyen sorulardan üretilen kişisel çözümler, ikiz sorular ve özel anlatımlar */
export function NotebookScreen() {
  const { state, go, cloud, viewer } = useApp();
  const canAsk = cloud.status === 'ready' && !!cloud.me && !viewer;
  const [open, setOpen] = useState<NotebookEntry | null>(null);
  const [card, setCard] = useState<PersonalCard | null>(null);
  const weak = weakPoints(state);
  const entries = [...notebook.entries].sort((a, b) => b.date.localeCompare(a.date));
  const solved = (e: NotebookEntry) => e.twins.every((t) => state.attempts.some((a) => a.itemId === t.id && a.correct));

  if (open) return <EntryView e={open} onBack={() => setOpen(null)} />;
  if (card) return <CardView c={card} onBack={() => setCard(null)} />;

  return (
    <Page title="Hata defterim" sub="Çözemediğin sorular burada çözüme ve pratiğe dönüşür">
      {canAsk && <button className="btn primary wide" onClick={() => go({ name: 'ask' })}>📷 Yeni soru gönder</button>}
      {!entries.length && (
        <div className="card highlight">
          <h3>Nasıl çalışır?</h3>
          <ol className="tight">
            <li>Sınavda ya da denemede çözemediğin (ya da yanlış yaptığın) sorunun fotoğrafını {canAsk ? <><b>Soru gönder</b> ile buradan</> : 'çekip babana'} gönder.</li>
            <li>Soru burada adım adım çözümüyle, büyük olasılıkla nerede takıldığınla ve akılda kalacak tek fikirle görünür.</li>
            <li>Aynı mantıkta özgün "ikiz" sorular <b>Tekrar zamanı</b>na otomatik eklenir.</li>
            <li>Benzer hatalar birikince sana özel bir anlatım kartı hazırlanır.</li>
          </ol>
          <p className="small muted">Hata yapmak öğrenmenin parçası. Bu defter, hangi soruyu yanlış yaptığını değil, artık nasıl çözebildiğini gösterir.</p>
        </div>
      )}

      {weak.length > 0 && (
        <div className="card">
          <h3>Odaklanılacak konular</h3>
          <p className="small muted">Hata defteri ve son 30 günlük çalışmalarına göre. Bir konuda arka arkaya ipucusuz doğru yaptıkça listede aşağı iner.</p>
          <ul className="status-list">
            {weak.map((w) => {
              const top = (Object.entries(w.errs) as [ErrorType, number][]).sort((a, b) => b[1] - a[1])[0];
              return (
                <li key={w.skill}>
                  <span><b>{skillById(w.skill).short}</b> <span className="small muted">· {unitOf(w.skill).short}{top ? ` · en sık: ${errorTypeLabel[top[0]]}` : ''}</span></span>
                  <button className="btn small" onClick={() => go({ name: 'skill', id: w.skill })}>Çalış</button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {notebook.personal.length > 0 && (
        <>
          <h3 className="section-title">Sana özel anlatımlar</h3>
          {notebook.personal.map((c) => (
            <button key={c.id} className="card clickable" onClick={() => setCard(c)}>
              <span className="badge">Ela'ya özel</span> <span className="small muted">{skillById(c.skill).short}</span>
              <h3>{c.title}</h3>
              <p className="small muted">{c.basedOn.length} sorudan çıkan örüntü</p>
            </button>
          ))}
        </>
      )}

      {entries.length > 0 && <h3 className="section-title">Sorular ({entries.length})</h3>}
      {entries.map((e) => (
        <button key={e.id} className="card clickable" onClick={() => setOpen(e)}>
          <div className="row between"><span className="badge">{skillById(e.skill).short}</span><span className="small muted">{e.date}{solved(e) ? ' · ✓ ikizleri çözüldü' : ''}</span></div>
          <p className="small"><b>{e.source}</b></p>
          <Tex as="p">{e.keyIdea}</Tex>
          <div className="chips small">{e.errorTypes.map((t) => <span key={t} className="chip">{errorTypeLabel[t]}</span>)}</div>
        </button>
      ))}
    </Page>
  );
}

function EntryView({ e, onBack }: { e: NotebookEntry; onBack: () => void }) {
  const { addAttempt } = useApp();
  const [shown, setShown] = useState(0);
  const [tryFirst, setTryFirst] = useState(true);
  const [twin, setTwin] = useState(0);
  const why = e.whyCard ? whyById(e.whyCard) : undefined;
  return (
    <Page title="Hata defteri" sub={`${e.source} · ${e.date}`} actions={<button className="btn small ghost" onClick={onBack}>Deftere dön</button>}>
      <div className="card">
        <span className="badge">Sorunun özü</span>{e.origin === 'ai' && <span className="badge soft">✦ yapay zekâ çözümü{e.confidence === 'low' ? ' · emin değil' : ''}</span>}
        <Tex as="p" className="prompt">{e.summary}</Tex>
        {e.figure && <Figure spec={e.figure} />}
        {tryFirst ? (
          <div className="actions">
            <button className="btn primary" onClick={() => setTryFirst(false)}>Bir kez daha kendim denedim, çözümü göster</button>
          </div>
        ) : (
          <>
            <div className="feedback info"><b>Nerede takılmış olabilirsin?</b> <Tex>{e.whatHappened}</Tex></div>
            <Listen label="Çözümü dinle" text={() => [e.summary, e.whatHappened, ...e.steps.map((s, i) => `${i + 1}. adım: ${s.do}. ${s.why}`), `Cevap: ${e.answer}`, `Akılda kalacak fikir: ${e.keyIdea}`].join('. ')} />
            {e.origin === 'ai' && e.confidence === 'low' && <p className="small feedback warn">Bu çözümde yapay zekâ emin olmadığını söyledi. Öğretmenine ya da babana da göstermen iyi olur.</p>}
            <ol className="worked">
              {e.steps.slice(0, shown + 1).map((s, i) => <li key={i}><Tex as="div">{s.do}</Tex><details><summary>Neden bu adım?</summary><Tex>{s.why}</Tex></details></li>)}
            </ol>
            {shown < e.steps.length - 1 ? <button className="btn" onClick={() => setShown(shown + 1)}>Sonraki adım</button>
              : <div className="feedback ok"><b>Cevap:</b> <Tex>{e.answer}</Tex></div>}
          </>
        )}
      </div>
      {!tryFirst && <div className="card highlight"><b>Akılda kalacak tek fikir:</b> <Tex>{e.keyIdea}</Tex></div>}
      {!tryFirst && why && <WhyCardView card={why} compact />}
      {!tryFirst && e.twins.length > 0 && (
        twin < e.twins.length ? (
          <>
            <h3 className="section-title">İkiz soru {twin + 1} / {e.twins.length}</h3>
            <p className="small muted">Aynı mantık, farklı sayılar ve bağlam. Bu soru tekrar planına da eklendi.</p>
            <ItemRunner key={e.twins[twin].id} item={e.twins[twin]} ctx="notebook" onDone={(a) => { addAttempt(a); setTwin(twin + 1); }} />
          </>
        ) : <div className="card"><p>İkiz soruları bitirdin. Bu konu birkaç gün sonra <b>Tekrar zamanı</b>'nda yeniden karşına çıkacak.</p><button className="btn primary" onClick={onBack}>Deftere dön</button></div>
      )}
    </Page>
  );
}

function CardView({ c, onBack }: { c: PersonalCard; onBack: () => void }) {
  const { addAttempt } = useApp();
  const [i, setI] = useState(0);
  return (
    <Page title={c.title} sub={`Ela'ya özel · ${skillById(c.skill).short}`} actions={<button className="btn small ghost" onClick={onBack}>Deftere dön</button>}>
      <div className="card"><span className="badge">Gözlenen örüntü</span><Tex as="p">{c.pattern}</Tex></div>
      <div className="card why"><Tex as="div">{c.body}</Tex></div>
      <div className="card soft"><h4>Soru çözerken kendine sor</h4><ul>{c.checklist.map((x, k) => <li key={k}><Tex>{x}</Tex></li>)}</ul></div>
      {i < c.practice.length ? <ItemRunner key={c.practice[i].id} item={c.practice[i]} ctx="notebook" onDone={(a) => { addAttempt(a); setI(i + 1); }} />
        : <div className="card"><p>Bu kartın alıştırmalarını bitirdin.</p><button className="btn primary" onClick={onBack}>Deftere dön</button></div>}
    </Page>
  );
}
