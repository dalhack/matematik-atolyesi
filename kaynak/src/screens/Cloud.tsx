import { useEffect, useState } from 'react';
import { useApp } from '../app';
import { Page } from '../components/Layout';
import { Tex } from '../components/Tex';
import { sb, toEmail, callAi } from '../cloud/client';
import { resultToEntry, skillListForAi, compressImage, safeAi } from '../cloud/ai';
import { skillById, errorTypeLabel, notebook } from '../content';
import { weakPoints } from '../engine/adaptive';
import { weeklyReport, ParentReport } from './Progress';
import { MicButton, Listen } from '../voice/VoiceUI';
import { ParentFeedback } from '../feedback/FeedbackUI';
import { DevRequests } from '../feedback/DevRequests';

// ---------------- Giriş ----------------
export function LoginScreen() {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!sb) return;
    setBusy(true); setErr('');
    const { error } = await sb.auth.signInWithPassword({ email: toEmail(u), password: p });
    setBusy(false);
    if (error) setErr(navigator.onLine === false ? 'İnternet bağlantısı yok. İlk giriş için internet gerekiyor; sonra uygulama internetsiz de açılır.' : 'Kullanıcı adı ya da şifre hatalı.');
  };
  return (
    <div className="page">
      <header className="topbar"><span className="logo" aria-hidden>√</span><div className="topbar-title"><h1>Matematik Atölyesi</h1><p className="muted small">Bir kez giriş yapman yeterli; bu cihaz seni hatırlar.</p></div></header>
      <main>
        <form className="card" onSubmit={submit}>
          <label className="field">Kullanıcı adı ya da e-posta
            <input autoComplete="username" autoCapitalize="none" autoCorrect="off" value={u} onChange={(e) => setU(e.target.value)} placeholder="ela" />
          </label>
          <label className="field">Şifre
            <input type="password" autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} />
          </label>
          {err && <p className="feedback bad small">{err}</p>}
          <div className="actions"><button className="btn primary" disabled={busy || !u || !p}>{busy ? 'Giriş yapılıyor…' : 'Giriş yap'}</button></div>
          <p className="small muted">Ela: kullanıcı adı <b>ela</b>. Anne ve baba: iş e-posta adresleriniz.</p>
        </form>
      </main>
    </div>
  );
}

// ---------------- Hesap kartı (Ayarlar içinde) ----------------
export function AccountCard() {
  const { cloud } = useApp();
  const [pw, setPw] = useState(''); const [msg, setMsg] = useState('');
  if (!cloud.enabled) return null;
  if (cloud.status !== 'ready' || !cloud.me) return null;
  const changePw = async () => {
    if (pw.length < 8) { setMsg('Şifre en az 8 karakter olmalı.'); return; }
    const { error } = await sb!.auth.updateUser({ password: pw });
    setMsg(error ? 'Şifre değiştirilemedi: ' + error.message : 'Şifre değiştirildi.'); setPw('');
  };
  return (
    <div className="card">
      <h3>Hesap</h3>
      <p className="small">Giriş yapan: <b>{cloud.me.display_name}</b> ({cloud.me.role === 'parent' ? 'ebeveyn' : 'öğrenci'}) · <SyncBadge /></p>
      <label className="field">Yeni şifre<input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
      <div className="actions"><button className="btn" disabled={!pw} onClick={changePw}>Şifremi değiştir</button><button className="btn ghost" onClick={() => cloud.signOut()}>Çıkış yap</button></div>
      {msg && <p className="small">{msg}</p>}
    </div>
  );
}

export function SyncBadge() {
  const { cloud } = useApp();
  if (cloud.status !== 'ready' || !cloud.me) return null;
  const t = cloud.lastSync ? new Date(cloud.lastSync).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '';
  const label = cloud.me.role === 'parent' ? (cloud.lastSync ? `Ela'nın son kaydı: ${new Date(cloud.lastSync).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : 'Ela henüz giriş yapmadı')
    : { idle: 'Hesaba bağlı', saving: 'Kaydediliyor…', saved: `Kaydedildi ${t}`, offline: 'İnternet yok — cihazda kayıtlı, bağlanınca gönderilecek', error: 'Yedeklenemedi — cihazda kayıtlı' }[cloud.sync];
  return <span className={`sync sync-${cloud.sync}`}>{label}</span>;
}

// ---------------- Soru gönder (fotoğraf → yapay zekâ → hata defteri) ----------------
interface Sub { id: string; image_path: string; note: string | null; status: string; result: any; error: string | null; created_at: string; reviewed: boolean }

export function AskScreen() {
  const { cloud, update, go, state } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [source, setSource] = useState('');
  const [note, setNote] = useState('');
  const [phase, setPhase] = useState<'form' | 'upload' | 'solve' | 'done' | 'error' | 'blocked'>('form');
  const [msg, setMsg] = useState('');
  const [doneId, setDoneId] = useState<string | null>(null);
  const [subs, setSubs] = useState<Sub[]>([]);
  const loadSubs = async () => { if (!sb) return; const { data } = await sb.from('submissions').select('*').order('created_at', { ascending: false }).limit(20); setSubs((data ?? []) as Sub[]); };
  useEffect(() => { loadSubs(); }, []);
  useEffect(() => { if (!file) { setPreview(null); return; } const u = URL.createObjectURL(file); setPreview(u); return () => URL.revokeObjectURL(u); }, [file]);

  const addEntry = (subId: string, src: string, result: any) => {
    const conv = resultToEntry(subId, src, result);
    if (!conv) return null;
    update((s) => {
      if (s.aiNotebook.some((e) => e.id === conv.entry.id)) return;
      s.aiNotebook.push(conv.entry);
      s.notebookSeen.push(conv.entry.id);
      const r = s.review[conv.entry.skill];
      s.review[conv.entry.skill] = r ? { ...r, due: Math.min(r.due, Date.now()) } : { stage: 0, due: Date.now(), history: [] };
    });
    return conv;
  };

  const solve = async (subId: string, src: string) => {
    setPhase('solve'); setMsg('');
    const r = await callAi('solve', { submission_id: subId, skills: skillListForAi() });
    if (r.blocked) { setPhase('blocked'); setMsg(r.error ?? ''); loadSubs(); return; }
    if (r.error || !r.data?.result) { setPhase('error'); setMsg(r.error ?? 'Çözüm alınamadı.'); loadSubs(); return; }
    const conv = addEntry(subId, src, r.data.result);
    if (!conv) { setPhase('error'); setMsg('Fotoğraftaki soruyu okuyamadım. Daha yakından, gölgesiz ve düz çekip tekrar gönderir misin?'); loadSubs(); return; }
    setDoneId(conv.entry.id); setPhase('done'); loadSubs();
  };

  const send = async () => {
    if (!file || !sb || !cloud.me) return;
    try {
      setPhase('upload');
      const blob = await compressImage(file);
      const path = `${cloud.me.family_id}/${cloud.me.user_id}/${Date.now()}.jpg`;
      const up = await sb.storage.from('questions').upload(path, blob, { contentType: 'image/jpeg' });
      if (up.error) throw up.error;
      const fullNote = [source && `Kaynak: ${source}`, note].filter(Boolean).join('\n');
      const ins = await sb.from('submissions').insert({ family_id: cloud.me.family_id, student_id: cloud.me.user_id, image_path: path, note: fullNote }).select('id').single();
      if (ins.error) throw ins.error;
      await solve(ins.data.id, source);
    } catch (e: any) { setPhase('error'); setMsg(navigator.onLine === false ? 'İnternet bağlantısı yok.' : 'Gönderilemedi: ' + (e?.message ?? e)); }
  };

  const srcOf = (s: Sub) => (s.note ?? '').match(/^Kaynak: (.*)$/m)?.[1] ?? 'Gönderilen soru';
  const inNotebook = (s: Sub) => state.aiNotebook.some((e) => e.id === 'ai-' + s.id.slice(0, 8));

  return (
    <Page title="Soru gönder" sub="Çözemediğin soruyu çek; çözümü ve ikiz soruları hata defterine eklensin">
      {phase === 'form' && (
        <div className="card">
          <label className="btn primary photo-btn">📷 Fotoğraf çek ya da seç
            <input type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
          {preview && <img src={preview} alt="Seçilen soru" className="photo-preview" />}
          <label className="field">Nereden? (isteğe bağlı)<input value={source} onChange={(e) => setSource(e.target.value)} placeholder="ör. Deneme 3 · Soru 14" /></label>
          <label className="field">Nerede takıldın? (isteğe bağlı — yazarsan açıklama sana daha çok uyar)<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="ör. Nereden başlayacağımı bulamadım" /></label>
          <MicButton onAppend={(t) => setNote((x) => (x ? x + ' ' : '') + t)} />
          <p className="small muted">İpucu: Soruyu düz, gölgesiz ve tamamı görünecek şekilde çek. Kâğıttaki karalamaların da görünürse, nerede takıldığını daha iyi anlarım. Fotoğrafa yüzün ya da adın girmesin.</p>
          <div className="actions"><button className="btn primary" disabled={!file} onClick={send}>Gönder</button></div>
        </div>
      )}
      {(phase === 'upload' || phase === 'solve') && (
        <div className="card highlight"><p><b>{phase === 'upload' ? 'Fotoğraf gönderiliyor…' : 'Soru çözülüyor ve kontrol ediliyor…'}</b></p><p className="small muted">Bu yarım dakika kadar sürebilir. Bu sırada sorunun ilk adımı ne olabilir, bir düşün.</p><div className="spinner" aria-hidden /></div>
      )}
      {phase === 'done' && doneId && (
        <div className="card">
          <p className="feedback ok">Hata defterine eklendi. İkiz sorular <b>Tekrar zamanı</b>'na da girdi.</p>
          <div className="actions"><button className="btn primary" onClick={() => go({ name: 'notebook' })}>Hata defterimde aç</button><button className="btn ghost" onClick={() => { setFile(null); setNote(''); setSource(''); setPhase('form'); }}>Başka soru gönder</button></div>
        </div>
      )}
      {phase === 'blocked' && <div className="card notice"><p><b>Bu ayın yapay zekâ hakkı doldu.</b> Babana haber verildi; o onaylayınca gönderdiğin soru otomatik çözülmeye hazır olacak. Bu arada uygulamanın geri kalanı her zamanki gibi çalışıyor.</p><button className="btn" onClick={() => setPhase('form')}>Tamam</button></div>}
      {phase === 'error' && <div className="card"><p className="feedback warn">{msg}</p><button className="btn" onClick={() => setPhase('form')}>Tekrar dene</button></div>}

      {subs.length > 0 && <h3 className="section-title">Gönderdiklerim</h3>}
      {subs.map((s) => (
        <div key={s.id} className="card row between">
          <span className="small"><b>{srcOf(s)}</b> · {new Date(s.created_at).toLocaleDateString('tr-TR')}<br />
            <span className="muted">{s.status === 'done' ? (inNotebook(s) ? 'Hata defterinde' : 'Çözüldü') : s.status === 'blocked' ? 'Onay bekliyor' : s.status === 'pending' ? 'Sırada' : s.status === 'processing' ? 'Çözülüyor' : 'Çözülemedi'}</span></span>
          {s.status === 'done' && !inNotebook(s) && s.result && <button className="btn small" onClick={() => { const c = addEntry(s.id, srcOf(s), s.result); if (c) go({ name: 'notebook' }); }}>Deftere ekle</button>}
          {['pending', 'error', 'blocked'].includes(s.status) && phase === 'form' && <button className="btn small" onClick={() => solve(s.id, srcOf(s))}>Çöz</button>}
        </div>
      ))}
    </Page>
  );
}

// ---------------- Yapay zekâ öğretmen (yanlış cevaptan sonra) ----------------
export function AiTutor({ prompt, solution, studentAnswer, thinking }: { prompt: string; solution: string; studentAnswer: string; thinking: string }) {
  const { cloud, viewer } = useApp();
  const [q, setQ] = useState('');
  const [replies, setReplies] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  if (!cloud.enabled || cloud.status !== 'ready' || !cloud.me || viewer) return null;
  if (!open) return <button className="btn link ai-btn" onClick={() => setOpen(true)}>✦ Yapay zekâ öğretmene sor</button>;
  const ask = async () => {
    setBusy(true);
    const r = await callAi<{ reply: string }>('tutor', { item: { prompt, solution }, studentAnswer, thinking, question: q });
    setBusy(false);
    setReplies((x) => [...x, r.data?.reply ? safeAi(r.data.reply) : (r.blocked ? 'Bu ayın yapay zekâ hakkı doldu; ipuçları ve çözüm her zamanki gibi açık.' : (r.error ?? 'Şu an cevap alınamadı.'))]);
    setQ('');
  };
  return (
    <div className="card ai-box">
      <span className="badge">Yapay zekâ öğretmen</span>
      <p className="small muted">Cevabı söylemez; nerede takıldığını bulmana yardım eder. Matematik dışı sorulara cevap vermez.</p>
      {replies.map((r, i) => <div key={i}><Tex as="div" className="ai-reply">{r}</Tex><Listen text={r} /></div>)}
      {replies.length < 3 && <>
        <label className="field">Ne sormak istersin? (boş bırakabilirsin)<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ör. Neden bu yöntem çalışmıyor?" /></label>
        <MicButton onAppend={(t) => setQ((x) => (x ? x + ' ' : '') + t)} />
        <div className="actions"><button className="btn" disabled={busy} onClick={ask}>{busy ? 'Düşünüyor…' : replies.length ? 'Bir şey daha sor' : 'Sor'}</button></div>
      </>}
    </div>
  );
}

// ---------------- Yapay zekâdan farklı anlatım ----------------
export function AiExplain({ title, rule, tried }: { title: string; rule: string; tried: string[] }) {
  const { cloud, viewer } = useApp();
  const [q, setQ] = useState('');
  const [reply, setReply] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!cloud.enabled || cloud.status !== 'ready' || !cloud.me || viewer) return null;
  const ask = async () => {
    setBusy(true);
    const r = await callAi<{ reply: string }>('explain', { title, rule, tried, question: q });
    setBusy(false);
    setReply(r.data?.reply ? safeAi(r.data.reply) : (r.blocked ? 'Bu ayın yapay zekâ hakkı doldu.' : (r.error ?? 'Şu an cevap alınamadı.')));
  };
  return (
    <div className="card ai-box">
      <span className="badge">✦ Yapay zekâdan başka bir anlatım</span>
      <label className="field">Hangi kısmı anlamadın? (isteğe bağlı)<input value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <MicButton onAppend={(t) => setQ((x) => (x ? x + ' ' : '') + t)} />
      <div className="actions"><button className="btn" disabled={busy} onClick={ask}>{busy ? 'Hazırlanıyor…' : reply ? 'Bir kez daha, başka şekilde' : 'Anlat'}</button></div>
      {reply && <><Tex as="div" className="ai-reply">{reply}</Tex><Listen text={reply} /></>}
      <p className="small muted">Yapay zekâ yanılabilir. Bir açıklama kitaptaki kurala uymuyorsa, uygulamadaki "Neden?" kartı esastır.</p>
    </div>
  );
}

// ---------------- Ebeveyn ana sayfası ----------------
export function ParentHome() {
  const { cloud, state, go } = useApp();
  const [cap, setCap] = useState<{ cap: number; spend: number; blocked: boolean } | null>(null);
  const [subs, setSubs] = useState<Sub[]>([]);
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState(''); const [pwMsg, setPwMsg] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const load = async () => {
    const r = await callAi('status'); if (r.data) setCap(r.data);
    const { data } = await sb!.from('submissions').select('*').order('created_at', { ascending: false }).limit(30); setSubs((data ?? []) as Sub[]);
  };
  useEffect(() => { load(); }, []);
  const approve = async () => { setBusy(true); const r = await callAi('approve'); if (r.data) setCap(r.data); setBusy(false); load(); };
  const markReviewed = async (id: string) => { await sb!.from('submissions').update({ reviewed: true }).eq('id', id); load(); };
  const resetPw = async () => {
    if (!cloud.student) return;
    const { data, error } = await sb!.functions.invoke('family', { body: { action: 'reset_student_password', student_id: cloud.student.user_id, password: pw } });
    setPwMsg(error || data?.error ? 'Değiştirilemedi (en az 8 karakter).' : `Ela'nın yeni şifresi kaydedildi.`); setPw('');
  };
  const r = weeklyReport(state);
  return (
    <Page title={`Merhaba ${cloud.me?.display_name ?? ''}`} sub="Ela'nın atölyesi · ebeveyn paneli">
      <div className="card"><p className="small"><SyncBadge /> <button className="btn small ghost" onClick={() => cloud.refresh()}>Yenile</button></p>
        <p className="small muted">Bu hafta {r.week.length} etkinlik · Hata defteri {notebook.entries.length} soru · Odak: {weakPoints(state, 3).map((w) => skillById(w.skill).short).join(', ') || '—'}</p></div>

      <div className={`card ${cap?.blocked ? 'notice' : ''}`}>
        <h3>Yapay zekâ kullanımı (bu ay)</h3>
        {cap ? <>
          <div className="bar" role="meter" aria-valuemin={0} aria-valuemax={cap.cap} aria-valuenow={cap.spend}><span className="bar-fill" style={{ width: `${Math.min(100, (cap.spend / cap.cap) * 100)}%` }} /></div>
          <p className="small">${cap.spend.toFixed(2)} / ${cap.cap.toFixed(0)} {cap.blocked ? '— sınır doldu, Ela için yapay zekâ durdu.' : ''}</p>
          {cap.blocked && <button className="btn primary" disabled={busy} onClick={approve}>20 $ daha onayla</button>}
          <p className="small muted">Sınır her ay başında 20 $'a döner. Uygulamanın yapay zekâ dışındaki tüm bölümleri sınırdan etkilenmez.</p>
        </> : <p className="small muted">Yükleniyor… (Anthropic anahtarı henüz eklenmediyse burada hata görünebilir.)</p>}
      </div>

      <h3 className="section-title">Ela'nın gönderdiği sorular</h3>
      {!subs.length && <p className="small muted">Henüz soru gönderilmedi.</p>}
      {subs.map((s) => (
        <div key={s.id} className="card">
          <div className="row between"><span className="small"><b>{(s.note ?? '').match(/^Kaynak: (.*)$/m)?.[1] ?? 'Soru'}</b> · {new Date(s.created_at).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            <span className="small muted">{s.status === 'done' ? (s.reviewed ? '✓ kontrol edildi' : 'çözüldü') : s.status}</span></div>
          {s.status === 'done' && s.result && <>
            <button className="btn small ghost" onClick={() => setOpen(open === s.id ? null : s.id)}>{open === s.id ? 'Kapat' : 'Çözümü gör'}</button>
            {open === s.id && <div className="small">
              <Tex as="p">{safeAi(s.result.question_summary)}</Tex>
              <p><b>Konu:</b> {skillById(s.result.skill)?.short ?? s.result.skill} · <b>Hata türü:</b> {(s.result.errorTypes ?? []).map((t: any) => (errorTypeLabel as any)[t] ?? t).join(', ')} · <b>Güven:</b> {s.result.confidence}</p>
              <ol>{(s.result.steps ?? []).map((st: any, i: number) => <li key={i}><Tex>{safeAi(st.do)}</Tex></li>)}</ol>
              <p><b>Cevap:</b> <Tex>{safeAi(s.result.answer)}</Tex></p>
              {!s.reviewed && <button className="btn small" onClick={() => markReviewed(s.id)}>Kontrol ettim, doğru</button>}
            </div>}
          </>}
          {s.error && <p className="small muted">{s.error}</p>}
        </div>
      ))}

      <ParentFeedback />
      <DevRequests />
      <ParentReport />

      <div className="card">
        <h3>Ela'nın şifresi</h3>
        <label className="field">Yeni şifre (en az 8 karakter)<input value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        <button className="btn" disabled={pw.length < 8} onClick={resetPw}>Kaydet</button>
        {pwMsg && <p className="small">{pwMsg}</p>}
      </div>
      <div className="actions"><button className="btn ghost" onClick={() => go({ name: 'lessons' })}>Ela'nın derslerine göz at</button><button className="btn ghost" onClick={() => go({ name: 'settings' })}>Hesabım</button></div>
    </Page>
  );
}

// ---------------- Yapay zekâ ile hikâyeleştirme ----------------
export function AiStory({ title, rule }: { title: string; rule: string }) {
  const { cloud, viewer, state } = useApp();
  const [reply, setReply] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!cloud.enabled || cloud.status !== 'ready' || !cloud.me || viewer) return null;
  const theme = { paten: 'paten', binicilik: 'binicilik', manga: 'manga', arkadaslar: 'arkadaşlar', notr: 'okul ve arkadaşlar' }[state.settings.storyTheme];
  const ask = async () => {
    setBusy(true);
    const r = await callAi<{ reply: string }>('story', { title, rule, theme });
    setBusy(false);
    setReply(r.data?.reply ? safeAi(r.data.reply) : (r.blocked ? 'Bu ayın yapay zekâ hakkı doldu.' : (r.error ?? 'Şu an hikâye hazırlanamadı.')));
  };
  return (
    <div className="card ai-box">
      <span className="badge">✦ Bu konuyu bir hikâyeyle anlat</span>
      <p className="small muted">Tema: {theme} (Manga ve hikâye modundan değiştirebilirsin)</p>
      <div className="actions"><button className="btn" disabled={busy} onClick={ask}>{busy ? 'Yazılıyor…' : reply ? 'Başka bir hikâye' : 'Hikâyeyi yaz'}</button></div>
      {reply && <><Tex as="div" className="ai-reply">{reply}</Tex><Listen label="Hikâyeyi dinle" text={reply} /></>}
    </div>
  );
}
