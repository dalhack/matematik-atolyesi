import { useEffect, useState } from 'react';
import { useApp } from '../app';
import { Page } from '../components/Layout';
import { MicButton } from '../voice/VoiceUI';
import { KINDS, kindIcon, kindLabel, currentCtx, applyLocal, newFeedback, syncFeedback, fetchResponses } from './feedback';
import { skillById, subjectById, subjectOf } from '../content';
import type { FeedbackKind } from '../engine/store';

/** Her sayfadan açılabilen geri bildirim penceresi */
export function FeedbackSheet({ onClose, preset }: { onClose: () => void; preset?: FeedbackKind }) {
  const { update, go, state, cloud } = useApp();
  const [kind, setKind] = useState<FeedbackKind | null>(preset ?? null);
  const [text, setText] = useState('');
  const [share, setShare] = useState(true);
  const [sent, setSent] = useState<FeedbackKind | null>(null);
  const ctx = { ...currentCtx };
  const where = [ctx.subject ? subjectById(ctx.subject as any)?.short : '', ctx.skill ? skillById(ctx.skill)?.short : '', ctx.itemId ? 'bu soru' : ctx.screen].filter(Boolean).join(' · ');
  const send = () => {
    if (!kind) return;
    update((s) => { s.feedback.push(newFeedback(kind, text, ctx, share)); applyLocal(s, kind, ctx); });
    setSent(kind);
  };
  const online = cloud.status === 'ready' && !!cloud.me;
  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="Geri bildirim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet card">
        <div className="row between"><h3>Atölyeye geri bildirim</h3><button className="btn icon" onClick={onClose} aria-label="Kapat">×</button></div>
        {!sent ? <>
          <p className="small muted">{where ? <>Şu an: <b>{where}</b>. </> : ''}Ne hissettiğini söyle; atölye sana göre değişsin.</p>
          <div className="chips fb-kinds">{KINDS.map((k) => <button key={k.k} className={`chip ${kind === k.k ? 'on' : ''}`} onClick={() => setKind(k.k)}>{k.icon} {k.label}</button>)}</div>
          {kind && <p className="small muted">{KINDS.find((k) => k.k === kind)!.hint}</p>}
          <label className="field">İstersen anlat (yazarak ya da konuşarak)
            <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="ör. Bu sorudaki tablo kafamı karıştırdı / Hikâyeler daha uzun olsun" />
          </label>
          <MicButton onAppend={(t) => setText((x) => (x ? x + ' ' : '') + t)} />
          <label className="check small"><input type="checkbox" checked={share} onChange={() => setShare(!share)} /> Annem ve babam da görebilir</label>
          <p className="small muted">{online ? 'Geri bildirimin, atölyeyi geliştiren yapay zekâya (Claude) gider ve her akşam güncellemelerde dikkate alınır. Kutuyu kaldırırsan annen ve baban görmez.' : 'İnternete bağlanınca gönderilir.'}</p>
          <div className="actions"><button className="btn primary" disabled={!kind} onClick={send}>Gönder</button></div>
        </> : <>
          <p className="feedback ok">Teşekkürler! {sent === 'hata' ? 'Bu soru kontrol edilene kadar karışık turlarda sana gelmeyecek.' : sent === 'zor' || sent === 'anlamadim' ? 'Bu konuyu biraz kolaylaştırdım ve yarın kısa bir tekrar ekledim.' : sent === 'kolay' ? 'Bu konuda daha zor sorulara geçeceğim.' : sent === 'sikici' ? 'Bu tür soruları daha seyrek getireceğim.' : 'Not aldım; güncellemelerde dikkate alınacak.'}</p>
          {(sent === 'zor' || sent === 'anlamadim') && ctx.skill && <div className="actions"><button className="btn" onClick={() => { onClose(); go({ name: 'explain', skill: ctx.skill }); }}>Farklı bir anlatımla bak</button></div>}
          <div className="actions"><button className="btn ghost" onClick={onClose}>Kapat</button><button className="btn link" onClick={() => { onClose(); go({ name: 'feedback' }); }}>Geri bildirimlerim ({state.feedback.length})</button></div>
        </>}
      </div>
    </div>
  );
}

/** Soru bitince tek dokunuşla geri bildirim */
export function QuickRate({ itemId }: { itemId: string }) {
  const { update } = useApp();
  const [done, setDone] = useState<FeedbackKind | null>(null);
  const [open, setOpen] = useState(false);
  const rate = (k: FeedbackKind) => { const ctx = { ...currentCtx, itemId }; update((s) => { s.feedback.push(newFeedback(k, '', ctx, true)); applyLocal(s, k, ctx); }); setDone(k); };
  if (done) return <p className="small muted quick-rate">{kindIcon(done)} Not aldım, teşekkürler.</p>;
  return (
    <div className="quick-rate small">
      <span className="muted">Bu soru nasıldı?</span>
      {(['zor', 'kolay', 'sikici', 'hata'] as FeedbackKind[]).map((k) => <button key={k} className="chip" onClick={() => rate(k)} aria-label={kindLabel(k)} title={kindLabel(k)}>{kindIcon(k)}</button>)}
      <button className="chip" onClick={() => setOpen(true)}>💬 Anlat</button>
      {open && <FeedbackSheet onClose={() => setOpen(false)} />}
    </div>
  );
}

/** Gönderilmemiş geri bildirimleri gönderir, cevapları çeker (öğrenci hesabında arka planda çalışır). */
export function FeedbackSync() {
  const { cloud, state, update } = useApp();
  const pending = state.feedback.filter((f) => !f.synced).length;
  useEffect(() => {
    if (cloud.status !== 'ready' || cloud.me?.role !== 'student') return;
    let off = false;
    (async () => {
      const ok = await syncFeedback(state.feedback, cloud.me!.family_id, cloud.me!.user_id);
      const res = await fetchResponses();
      if (off) return;
      const map = new Map(res.map((r) => [r.id, r]));
      const changed = ok.length > 0 || state.feedback.some((f) => { const r = map.get(f.id); return r && (r.status !== f.status || (r.response ?? undefined) !== f.response); });
      if (changed) update((s) => { s.feedback.forEach((f) => { if (ok.includes(f.id)) f.synced = true; const r = map.get(f.id); if (r) { f.synced = true; f.status = r.status; f.response = r.response ?? undefined; } }); });
    })();
    return () => { off = true; };
  }, [cloud.status, pending]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

const STATUS: Record<string, string> = { new: 'Gönderildi', seen: 'Okundu', applied: 'Uygulandı ✓', wontfix: 'Değerlendirildi' };

export function FeedbackScreen() {
  const { state } = useApp();
  const [open, setOpen] = useState(false);
  const list = [...state.feedback].sort((a, b) => b.t - a.t);
  const adapted = Object.entries(state.adapt.skill).filter(([, v]) => v !== 0);
  return (
    <Page title="Geri bildirimlerim" sub="Söylediklerin atölyeyi değiştiriyor">
      <button className="btn primary wide" onClick={() => setOpen(true)}>💬 Yeni geri bildirim</button>
      {open && <FeedbackSheet onClose={() => setOpen(false)} />}
      {(adapted.length > 0 || state.adapt.hidden.length > 0) && (
        <div className="card soft small">
          <b>Senin için yapılan ayarlar</b>
          <ul className="tight">
            {adapted.map(([k, v]) => <li key={k}>{skillById(k)?.short ?? k}: {v < 0 ? 'daha kolay sorular ve daha çok destek' : 'daha zor sorular'}</li>)}
            {state.adapt.hidden.length > 0 && <li>Hata bildirdiğin {state.adapt.hidden.length} soru kontrol ediliyor.</li>}
            {Object.entries(state.adapt.typeBore).filter(([, v]) => v > 0).map(([t]) => <li key={t}>Sıkıcı bulduğun soru türü daha seyrek geliyor.</li>)}
          </ul>
        </div>
      )}
      {!list.length && <p className="small muted">Henüz geri bildirim göndermedin. Her sayfanın üstündeki 💬 düğmesiyle istediğin an yazabilir ya da konuşabilirsin.</p>}
      {list.map((f) => (
        <div key={f.id} className="card">
          <div className="row between"><span>{kindIcon(f.kind)} <b>{kindLabel(f.kind)}</b> <span className="small muted">{f.context.skill ? `· ${skillById(f.context.skill)?.short ?? ''}` : f.context.subject ? `· ${subjectById(f.context.subject as any)?.short}` : ''}</span></span><span className="small muted">{new Date(f.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} · {f.synced ? STATUS[f.status ?? 'new'] : 'Gönderilecek'}</span></div>
          {f.text && <p className="small">“{f.text}”</p>}
          {f.response && <p className="feedback info small"><b>Cevap:</b> {f.response}</p>}
        </div>
      ))}
    </Page>
  );
}

/** Ebeveyn paneli için: paylaşılan geri bildirimler */
export function ParentFeedback() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => { (async () => { const { sb } = await import('../cloud/client'); const { data } = await sb!.from('feedback').select('*').order('created_at', { ascending: false }).limit(30); setRows(data ?? []); })(); }, []);
  if (!rows.length) return null;
  return (
    <div className="card">
      <h3>Ela'nın geri bildirimleri</h3>
      <p className="small muted">Yalnızca Ela'nın sizinle paylaştıkları görünür. Her akşamki güncellemede bunlar dikkate alınır.</p>
      <ul className="status-list">{rows.map((r) => <li key={r.id}><span>{kindIcon(r.kind)} {kindLabel(r.kind)}{r.context?.skill ? ` · ${skillById(r.context.skill)?.short ?? ''}` : ''}{r.text ? `: “${r.text}”` : ''}{r.response ? <><br /><span className="small muted">→ {r.response}</span></> : null}</span><span className="small muted">{STATUS[r.status]}</span></li>)}</ul>
    </div>
  );
}

export const subjectOfSafe = (skill?: string) => { try { return skill ? subjectOf(skill) : undefined; } catch { return undefined; } };
