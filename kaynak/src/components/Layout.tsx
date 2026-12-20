import { useState, useEffect } from 'react';
import { useApp } from '../app';
import { FeedbackSheet } from '../feedback/FeedbackUI';
import { setCtx } from '../feedback/feedback';
import { stopSpeaking } from '../voice/speech';
import { isPreview } from '../cloud/client';

export function Page({ title, children, sub, actions }: { title: string; sub?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  const { back, screen, go, saved, viewer } = useApp();
  const [fb, setFb] = useState(false);
  useEffect(() => { setCtx({ screen: title }); return () => stopSpeaking(); }, [title]);
  return (
    <div className="page">
      <header className="topbar">
        {screen.name !== 'home' ? <button className="btn icon" onClick={back} aria-label="Geri">←</button> : <span className="logo" aria-hidden>√</span>}
        <div className="topbar-title">
          <h1>{title}</h1>
          {sub && <p className="muted small">{sub}</p>}
        </div>
        <div className="topbar-actions">
          {actions}
          {!viewer && <button className="btn icon fb-btn" onClick={() => setFb(true)} aria-label="Geri bildirim ver" title="Geri bildirim ver">💬</button>}
          {screen.name !== 'home' && <button className="btn icon" onClick={() => go({ name: 'home' })} aria-label="Ana sayfa">⌂</button>}
          {screen.name !== 'settings' && <button className="btn icon" onClick={() => go({ name: 'settings' })} aria-label="Ayarlar">⚙</button>}
        </div>
      </header>
      {!saved && <div className="banner warn small">Bu tarayıcı ilerlemeyi kaydetmeye izin vermiyor (gizli sekme olabilir). Çalışmaya devam edebilirsin; ama sayfa kapanınca ilerleme kaybolur. Ayarlar → Dışa aktar ile yedek alabilirsin.</div>}
      {isPreview && <div className="banner warn small">ÖNİZLEME: Onay bekleyen yeni sürüm. Burada yapılanlar kaydedilmez ve Ela'nın uygulamasını etkilemez.</div>}
      {viewer && screen.name !== 'home' && <div className="banner small">Ebeveyn görünümü: Ela'nın ekranlarına bakıyorsunuz. Burada yaptıklarınız Ela'nın ilerlemesine yazılmaz.</div>}
      <main>{children}</main>
      {fb && <FeedbackSheet onClose={() => setFb(false)} />}
    </div>
  );
}

export function Bar({ value, label, n }: { value: number | null; label: string; n?: number }) {
  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <div className="bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value === null ? undefined : Math.round(value * 100)} aria-label={label}>
        {value === null ? <span className="bar-empty">henüz veri yok</span> : <span className="bar-fill" style={{ width: `${Math.round(value * 100)}%` }} />}
      </div>
      {n !== undefined && <span className="bar-n muted small">{n ? `${n} kanıt` : ''}</span>}
    </div>
  );
}
