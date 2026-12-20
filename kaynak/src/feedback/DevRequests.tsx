import { useEffect, useState } from 'react';
import { useApp } from '../app';
import { sb } from '../cloud/client';
import { MicButton } from '../voice/VoiceUI';

interface Req { id: string; requester_name: string | null; created_at: string; text: string; scope: string | null; status: string; plan: string | null; response: string | null; preview_url: string | null; applied_version: string | null }
const ST: Record<string, string> = { new: 'Sırada (bu akşam incelenecek)', planned: 'Plan hazır — onayınızı bekliyor', approved: 'Onaylandı — bu akşam uygulanacak', preview: 'Önizlemede — onayınızı bekliyor', applied: 'Yayında ✓', rejected: 'Vazgeçildi', wontfix: 'Uygulanmadı' };

/** Ebeveynlerin uygulamaya yeni özellik ya da yapısal değişiklik istemesi */
export function DevRequests() {
  const { cloud } = useApp();
  const [rows, setRows] = useState<Req[]>([]);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async () => { const { data } = await sb!.from('dev_requests').select('*').order('created_at', { ascending: false }).limit(30); setRows((data ?? []) as Req[]); };
  useEffect(() => { load(); }, []);
  const send = async () => {
    if (text.trim().length < 3 || !cloud.me) return;
    setBusy(true);
    const { error } = await sb!.from('dev_requests').insert({ family_id: cloud.me.family_id, requester_id: cloud.me.user_id, requester_name: cloud.me.display_name, text: text.trim() });
    setBusy(false);
    if (error) { setMsg('Gönderilemedi: ' + error.message); return; }
    setText(''); setMsg('Alındı. Bu akşamki güncellemede incelenecek; küçük değişiklikler doğrudan, yapısal değişiklikler önce plan ve önizlemeyle size gelir.'); load();
  };
  const decide = async (id: string, approve: boolean) => {
    const { error } = await sb!.rpc('decide_dev_request', { rid: id, approve });
    setMsg(error ? 'İşlem yapılamadı: ' + error.message : approve ? 'Onaylandı; bu akşam yayına alınacak.' : 'Vazgeçildi.'); load();
  };
  return (
    <div className="card">
      <h3>Uygulamayı geliştir</h3>
      <p className="small muted">Yeni bir özellik, ekran ya da yapısal değişiklik isteyin: "Fen'e deney videoları gibi animasyonlar ekleyelim", "Ana sayfada önce Türkçe gelsin", "Haftalık rapor e-postayla gelsin"… Her akşam 21:43'te incelenir. Küçük değişiklikler doğrudan uygulanır; yapısal değişikliklerde önce plan ve önizleme bağlantısı gelir, siz onaylayınca yayına girer.</p>
      <label className="field">İsteğiniz
        <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ne değişsin, neden?" />
      </label>
      <MicButton onAppend={(t) => setText((x) => (x ? x + ' ' : '') + t)} />
      <div className="actions"><button className="btn primary" disabled={busy || text.trim().length < 3} onClick={send}>Gönder</button></div>
      {msg && <p className="small">{msg}</p>}
      {rows.map((r) => (
        <div key={r.id} className="card soft small dev-req">
          <div className="row between"><b>{r.requester_name ?? 'Ebeveyn'}</b><span className="muted">{new Date(r.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} · {ST[r.status] ?? r.status}{r.scope ? ` · ${r.scope === 'yapisal' ? 'yapısal' : 'küçük'}` : ''}</span></div>
          <p>“{r.text}”</p>
          {r.plan && <details open={r.status === 'planned' || r.status === 'preview'}><summary>Plan</summary><p className="pre-wrap">{r.plan}</p></details>}
          {r.preview_url && r.status === 'preview' && <p><a href={r.preview_url} target="_blank" rel="noreferrer">Önizlemeyi aç →</a> <span className="muted">(Ela'nın uygulamasını etkilemez)</span></p>}
          {r.response && <p className="feedback info">{r.response}</p>}
          {(r.status === 'planned' || r.status === 'preview') && <div className="actions"><button className="btn primary" onClick={() => decide(r.id, true)}>{r.status === 'preview' ? 'Yayına al' : 'Onayla'}</button><button className="btn ghost" onClick={() => decide(r.id, false)}>Vazgeç</button></div>}
        </div>
      ))}
    </div>
  );
}
