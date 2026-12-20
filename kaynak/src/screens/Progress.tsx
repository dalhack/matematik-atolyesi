import { useMemo, useState } from 'react';
import { useApp } from '../app';
import { AccountCard } from './Cloud';
import { Page, Bar } from '../components/Layout';
import { skills, skillById, dimLabel, errorTypeLabel, whyCards, lessons, units, unitOf, notebook, subjects, subjectById, fixes } from '../content';
import type { SubjectId } from '../content/types';
import { indicators, mastery, masteryLabel, route, calibration, firstStepSupport, errorCounts, confidenceCalibration, DAY, weakPoints, type Mastery } from '../engine/adaptive';
import type { State } from '../engine/store';
import type { ErrorType } from '../content/types';
import { Tex } from '../components/Tex';
import { defaultState } from '../engine/store';

// ---------------- Konu haritası ----------------
export function MapScreen({ subject }: { subject?: SubjectId }) {
  const { state, go } = useApp();
  const shown = units.filter((u) => (u.subject ?? 'mat') === (subject ?? 'mat'));
  const st = (id: string): Mastery => { const m = mastery(state.attempts, id); return m === 'baslanmadi' && state.diagnosticResult?.[id] === 'guclu' ? 'gelisiyor' : m; };
  const [uid, setUid] = useState<string | null>(null);
  if (!uid) return (
    <Page title="Konu haritam" sub={`${subjectById(subject ?? 'mat').title} · ${shown.length} konu`}>
      <div className="chips">{subjects.map((x) => <button key={x.id} className={`chip ${(subject ?? 'mat') === x.id ? 'on' : ''}`} onClick={() => go({ name: 'map', subject: x.id })}>{x.short}</button>)}</div>
      <div className="unit-grid">
        {shown.map((u) => {
          const us = skills.filter((s) => (s.unit ?? 'karekok') === u.id);
          const done = us.filter((s) => st(s.id) === 'ustalasti').length, prog = us.filter((s) => st(s.id) === 'gelisiyor').length;
          const hasLesson = lessons.some((l) => unitOf(l.skill).id === u.id);
          return (
            <button key={u.id} className="tile unit-tile" onClick={() => setUid(u.id)}>
              <span className="tile-icon" aria-hidden>{u.order}</span>
              <span className="tile-title">{u.title}</span>
              <span className="tile-desc">{u.code} · {us.length} beceri{hasLesson ? ' · ders var' : ''}</span>
              <span className="unit-bar" aria-label={`${done} sağlam, ${prog} gelişiyor`}><i style={{ width: `${(done / Math.max(1, us.length)) * 100}%` }} className="u-done" /><i style={{ width: `${(prog / Math.max(1, us.length)) * 100}%` }} className="u-prog" /></span>
            </button>
          );
        })}
      </div>
      <div className="legend small"><span><i className="dot ustalasti" /> Sağlam</span><span><i className="dot gelisiyor" /> Gelişiyor</span></div>
    </Page>
  );
  const u = units.find((x) => x.id === uid)!;
  const us = skills.filter((s) => (s.unit ?? 'karekok') === uid);
  const inUnit = new Set(us.map((s) => s.id));
  const depth: Record<string, number> = {};
  const f = (id: string): number => (depth[id] ??= Math.max(-1, ...skillById(id).requires.filter((r) => inUnit.has(r)).map(f)) + 1);
  us.forEach((s) => f(s.id));
  const layers: string[][] = []; us.forEach((s) => { (layers[depth[s.id]] ??= []).push(s.id); });
  const W = 440, rowH = 78, nodeW = 104, nodeH = 44;
  const pos: Record<string, { x: number; y: number }> = {};
  layers.forEach((ids, li) => ids.forEach((id, i) => { pos[id] = { x: ((i + 1) * W) / (ids.length + 1), y: 34 + li * rowH }; }));
  const H = 34 + layers.length * rowH;
  const external = [...new Set(us.flatMap((s) => s.requires.filter((r) => !inUnit.has(r))))];
  return (
    <Page title={u.title} sub={`${u.code} · oklar: hangi beceri hangisine dayanıyor`} actions={<button className="btn small ghost" onClick={() => setUid(null)}>Tüm konular</button>}>
      {external.length > 0 && <p className="small">Başka konulardan dayanaklar: {external.map((r) => <button key={r} className="chip" onClick={() => go({ name: 'skill', id: r })}>{skillById(r).short}</button>)}</p>}
      <div className="card map-card">
        <svg viewBox={`0 0 ${W} ${H}`} className="map-svg" role="group" aria-label="Kavram bağımlılık haritası">
          <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" className="map-arrow" /></marker></defs>
          {us.flatMap((s) => s.requires.filter((r) => inUnit.has(r)).map((r) => (
            <line key={r + s.id} x1={pos[r].x} y1={pos[r].y + nodeH / 2} x2={pos[s.id].x} y2={pos[s.id].y - nodeH / 2 - 2} className="map-edge" markerEnd="url(#arr)" />
          )))}
          {us.map((s) => (
            <g key={s.id} className={`map-node ${st(s.id)} ${s.lessonId || lessons.some((l) => l.skill === s.id) ? 'has-lesson' : ''} ${s.prerequisite ? 'pre' : ''}`} transform={`translate(${pos[s.id].x - nodeW / 2},${pos[s.id].y - nodeH / 2})`}
              onClick={() => go({ name: 'skill', id: s.id })} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && go({ name: 'skill', id: s.id })} aria-label={`${s.short}: ${masteryLabel[st(s.id)]}`}>
              <rect width={nodeW} height={nodeH} rx={10} />
              <text x={nodeW / 2} y={18} textAnchor="middle" className="map-t1">{s.short.length > 18 ? s.short.slice(0, 17) + '…' : s.short}</text>
              <text x={nodeW / 2} y={34} textAnchor="middle" className="map-t2">{s.kazanim.split(' ')[0]}{s.lessonId || lessons.some((l) => l.skill === s.id) ? ' · ders' : ''}</text>
            </g>
          ))}
        </svg>
        <div className="legend small">
          {(['baslanmadi', 'basladi', 'gelisiyor', 'ustalasti'] as Mastery[]).map((m) => <span key={m}><i className={`dot ${m}`} /> {masteryLabel[m]}</span>)}
        </div>
      </div>
      {uid === 'karekok' && <div className="card soft small"><Tex as="p">{"<b>Neden bu sıra?</b> Program sırası M.8.1.3.1 → 8'dir. Ondalıkların karekökü (M.8.1.3.7) yalnızca karekökün anlamına dayanır; doğal sayı yapan çarpanlar (M.8.1.3.6) ise çarpma kuralına. Kesirli üs ($a^{1/2}$) 8. sınıf programında olmadığı için zorunlu hedef değildir."}</Tex></div>}
    </Page>
  );
}

// ---------------- Öğrenci gelişim ekranı ----------------
export function ProgressScreen() {
  const { state, go } = useApp();
  const [sel, setSel] = useState<string>('K1');
  const ind = indicators(state.attempts, sel);
  const cal = calibration(state, sel);
  const fs = firstStepSupport(state.attempts);
  const hinted = state.attempts.filter((a) => a.hint > 0).length;
  const keys = ['kavram', 'gerekce', 'ilkAdim', 'islem', 'hataFark', 'transfer', 'kontrol'] as const;
  const active = skills.filter((s) => state.attempts.some((a) => a.skill === s.id));
  return (
    <Page title="Gelişimim" sub="Tek bir puan yok — her beceri ayrı">
      {!state.attempts.length && <div className="card"><p>Henüz veri yok. Keşif turu ya da bir dersle başladığında burada neleri kendi başına yapabildiğini göreceksin.</p></div>}
      <div className="card">
        <h3>Konular</h3>
        <ul className="status-list">{route(state).filter((r) => !skillById(r.skill).prerequisite || r.status !== 'baslanmadi').map((r) => (
          <li key={r.skill}><button className="btn link" onClick={() => setSel(r.skill)}>{skillById(r.skill).short}</button><span className={`pill ${r.status}`}>{masteryLabel[r.status]}</span></li>
        ))}</ul>
        <p className="small muted">"Sağlam" demek için yalnızca doğru cevap yetmez: ipucusuz çözüm, yeni bir soruya aktarma ve gerekçe/hata bulma da gerekir.</p>
      </div>
      {active.length > 0 && (
        <div className="card">
          <div className="chips">{active.map((s) => <button key={s.id} className={`chip ${sel === s.id ? 'on' : ''}`} onClick={() => setSel(s.id)}>{s.short}</button>)}</div>
          <h3>{skillById(sel).title}</h3>
          {keys.map((k) => <Bar key={k} label={dimLabel[k]} value={ind[k].value} n={ind[k].n} />)}
          <Bar label="Bağımsız çözüm" value={ind.bagimsiz.value} n={ind.bagimsiz.n} />
          <Bar label="Kalıcılık (tekrarlarda)" value={ind.kalicilik.value} n={ind.kalicilik.n} />
          <h4>Senin hissin ve yaptıkların</h4>
          {cal.self === null ? <p className="small muted">Bu konunun dersini bitirdiğinde kendi değerlendirmeni de burada göreceksin.</p> : (
            <>
              <Bar label="Kendi değerlendirmen" value={cal.self} />
              <Bar label="Çalışmalarında görülen" value={cal.objective} />
              {cal.gap !== null && <p className="small">{cal.gap > 0.15 ? 'Yaptıkların, kendini değerlendirdiğinden daha iyi görünüyor.' : cal.gap < -0.15 ? 'Kendini, çalışmalarında görünenden biraz daha emin hissediyorsun; tekrar zamanı bunu netleştirir.' : 'Kendi değerlendirmen ile yaptıkların birbirine yakın.'}</p>}
            </>
          )}
        </div>
      )}
      <div className="card">
        <h3>Strateji becerileri</h3>
        <Bar label="İlk adımı kendin bulma" value={fs.rate} n={fs.n} />
        <p className="small muted">Bu oran arttıkça "İlk adımı bul" bölümündeki destek kendiliğinden azalır.</p>
        <p className="small">İpucu kullanılan deneme: {hinted} / {state.attempts.length}. İpucu bir ceza değildir; burada sadece hangi kısmı destekle yaptığını görmek için var.</p>
      </div>
      <div className="card soft small">
        <h4>Ebeveyn ekranında ne görünür?</h4>
        <p>Konu ve beceri gelişimi, hata türleri, ipucu kullanımı, tekrar sonuçları; uygulamayı hangi gün ve saatlerde, ne kadar süre açtığın ve hangi bölümlerde çalıştığın. <b>Notların ve "Aklıma takılanlar" görünmez</b>; yalnızca "paylaş" olarak işaretlediklerin görünür. Ders sonu değerlendirmelerin: {state.settings.shareReflections ? 'paylaşılıyor' : 'paylaşılmıyor'} (Ayarlar).</p>
        <button className="btn small ghost" onClick={() => go({ name: 'parent' })}>Ebeveyn ekranını önizle</button>
      </div>
    </Page>
  );
}

// ---------------- Ebeveyn ekranı ----------------
export function weeklyReport(state: State, now = Date.now()) {
  const since = now - 7 * DAY;
  const week = state.attempts.filter((a) => a.t >= since);
  const learned = skills.filter((s) => ['ustalasti', 'gelisiyor'].includes(mastery(state.attempts, s.id)));
  const dimsAll = (['kavram', 'gerekce', 'ilkAdim', 'islem', 'hataFark', 'transfer', 'kontrol'] as const).map((k) => {
    const xs = state.attempts.filter((a) => a.dims.includes(k) && !a.notLearned).slice(-10);
    return { k, label: dimLabel[k], v: xs.length ? xs.filter((x) => x.correct && x.hint <= 2).length / xs.length : null, n: xs.length };
  });
  const strong = dimsAll.filter((d) => d.n >= 2 && (d.v ?? 0) >= 0.7);
  const support = dimsAll.filter((d) => d.n >= 2 && (d.v ?? 1) < 0.5);
  const errs = Object.entries(errorCounts(state.attempts, since)).sort((a, b) => b[1] - a[1]) as [ErrorType, number][];
  const fs = firstStepSupport(state.attempts);
  const fsOld = firstStepSupport(state.attempts.filter((a) => a.t < since));
  const islem = state.attempts.filter((a) => a.dims.includes('islem') && !a.notLearned);
  const hintShare = week.length ? week.filter((a) => a.hint > 0).length / week.length : null;
  const reviews = Object.entries(state.review).flatMap(([sk, r]) => r.history.map((h) => ({ sk, ...h })));
  const calibs = skills.map((s) => ({ s, c: calibration(state, s.id) })).filter((x) => x.c.gap !== null);
  const next = route(state).filter((r) => r.unlocked && r.status !== 'ustalasti').slice(0, 2).map((r) => skillById(r.skill).short);
  return { week, learned, strong, support, errs, fs, fsOld, islemAcc: islem.length ? islem.filter((x) => x.correct).length / islem.length : null, hintShare, reviews, calibs, next, conf: confidenceCalibration(state.attempts) };
}

export function ParentScreen() {
  return (
    <Page title="Ebeveyn görünümü" sub="Not verme ya da denetim aracı değildir"><ParentReport /></Page>
  );
}

export function ParentReport() {
  const { state } = useApp();
  const r = weeklyReport(state);
  const pct = (x: number | null) => (x === null ? '—' : `%${Math.round(x * 100)}`);
  const text = [
    `${state.settings.appName} — haftalık kısa rapor (${new Date().toLocaleDateString('tr-TR')})`,
    `Bu hafta ${r.week.length} soru/etkinlik üzerinde çalışıldı.`,
    `Öğrenilen/gelişen kavramlar: ${r.learned.map((s) => s.short).join(', ') || 'henüz yok'}.`,
    `Güçlenen beceriler: ${r.strong.map((d) => d.label).join(', ') || 'henüz yeterli veri yok'}.`,
    `Destek gerektiren alanlar: ${r.support.map((d) => d.label).join(', ') || 'belirgin bir alan yok'}.`,
    `Tekrarlayan hata türleri: ${r.errs.slice(0, 3).map(([k, n]) => `${errorTypeLabel[k]} (${n})`).join(', ') || 'yok'}.`,
    `İlk adımı bağımsız belirleme: ${pct(r.fs.rate)}${r.fsOld.rate !== null ? ` (önceki dönem ${pct(r.fsOld.rate)})` : ''}.`,
    `İşlem doğruluğu: ${pct(r.islemAcc)}. İpucu kullanılan deneme oranı: ${pct(r.hintShare)}.`,
    `Tekrarlarda hatırlama: ${r.reviews.length ? `${r.reviews.filter((x) => x.ok).length}/${r.reviews.length} başarılı tekrar` : 'henüz tekrar yok'}.`,
    `Önerilen sonraki adımlar: ${r.next.join(', ') || '—'}.`,
    `Hata defteri: ${notebook.entries.length} soru; odaklanılacak konular: ${weakPoints(state, 3).map((w) => skillById(w.skill).short).join(', ') || '—'}.`,
  ].join('\n');
  const shared = state.notes.filter((n) => n.shared);
  const refl = state.reflections.filter((x) => x.shared);
  return (
    <>
      <div className="card soft small">
        <p>Bu ekran Ela'nın <b>nasıl</b> öğrendiğini gösterir. Akranlarla karşılaştırma ya da puan sıralaması yoktur. Çalışma süreleri yalnızca bilgi içindir; uygulama Ela'ya süre hedefi ya da geri sayım göstermez. Ela'nın kişisel notları yalnızca kendisi "paylaş" dediyse görünür; Ela bu ekranda nelerin göründüğünü kendi "Gelişimim" sayfasında görebilir.</p>
        <p>Önerilen kullanım: rakamlar yerine Ela'ya "Bu hafta hangi kuralın nedenini keşfettin?" gibi sorular sormak.</p>
      </div>
      <div className="card">
        <h3>Bu hafta</h3>
        <dl className="kv">
          <dt>Öğrenilen kavramlar</dt><dd>{r.learned.map((s) => s.short).join(', ') || 'Henüz yok'}</dd>
          <dt>Güçlenen beceriler</dt><dd>{r.strong.map((d) => d.label).join(', ') || 'Yeterli veri yok'}</dd>
          <dt>Destek gerektiren alanlar</dt><dd>{r.support.map((d) => d.label).join(', ') || 'Belirgin bir alan yok'}</dd>
          <dt>Tekrarlayan hata türleri</dt><dd>{r.errs.map(([k, n]) => `${errorTypeLabel[k]} (${n})`).join(', ') || 'Yok'}</dd>
          <dt>İlk adımı bağımsız belirleme</dt><dd>{pct(r.fs.rate)} {r.fsOld.rate !== null && <span className="muted">(önce {pct(r.fsOld.rate)})</span>}</dd>
          <dt>İşlem doğruluğu</dt><dd>{pct(r.islemAcc)}</dd>
          <dt>İpucu kullanımı</dt><dd>{pct(r.hintShare)} <span className="muted">— ipucu ceza değildir</span></dd>
          <dt>Kalıcılık (tekrarlar)</dt><dd>{r.reviews.length ? `${r.reviews.filter((x) => x.ok).length}/${r.reviews.length} başarılı` : 'Henüz tekrar yok'}</dd>
          <dt>Öz değerlendirme ↔ performans</dt><dd>{r.calibs.length ? r.calibs.map(({ s, c }) => `${s.short}: ${c.gap! > 0.15 ? 'kendini olduğundan düşük görüyor' : c.gap! < -0.15 ? 'kendini biraz yüksek görüyor' : 'uyumlu'}`).join('; ') : `Başlangıç öz değerlendirmesi ${state.selfRating0}/10; karşılaştırma için ders sonu değerlendirmesi gerekiyor.`}</dd>
          <dt>Önerilen sonraki adımlar</dt><dd>{r.next.join(', ') || '—'}</dd>
          <dt>Hata defteri</dt><dd>{notebook.entries.length} soru{notebook.entries.length ? ` · odak: ${weakPoints(state, 3).map((w) => skillById(w.skill).short).join(', ')}` : ' — sınavda çözülemeyen soruların fotoğrafları eklendikçe dolacak'}</dd>
        </dl>
      </div>
      <div className="card">
        <h3>Haftalık kısa rapor</h3>
        <pre className="report">{text}</pre>
        <div className="actions">
          <button className="btn" onClick={() => { try { navigator.clipboard.writeText(text); } catch { /* */ } }}>Kopyala</button>
          <button className="btn ghost" onClick={() => window.print()}>Yazdır / PDF</button>
        </div>
      </div>
      {(shared.length > 0 || refl.length > 0) && (
        <div className="card"><h3>Ela'nın paylaştıkları</h3>
          {shared.map((n) => <p key={n.id} className="small">“{n.text}”</p>)}
          {refl.map((x, i) => <p key={i} className="small">Ders değerlendirmesi: anladığı — {x.understood || '—'}; karışık gelen — {x.confusing || '—'}</p>)}
        </div>
      )}
    </>
  );
}

// ---------------- Aklıma takılanlar ----------------
export function NotesScreen() {
  const { state, update } = useApp();
  const [text, setText] = useState('');
  const [skill, setSkill] = useState('');
  const suggestions = useMemo(() => {
    const t = text.toLocaleLowerCase('tr');
    if (t.length < 3) return [];
    const words = t.split(/\W+/u).filter((w) => w.length > 3);
    return whyCards.filter((w) => words.some((x) => (w.title + w.need + w.misconceptions.join(' ')).toLocaleLowerCase('tr').includes(x))).slice(0, 3);
  }, [text]);
  return (
    <Page title="Aklıma takılanlar" sub="Soruların, notların — varsayılan olarak sadece senin">
      <div className="card">
        <label className="field">Ne takıldı aklına?<textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="ör. Neden √(a+b) ile √a+√b aynı değil?" /></label>
        <label className="field">Konu (isteğe bağlı)<select value={skill} onChange={(e) => setSkill(e.target.value)}><option value="">—</option>{skills.filter((s) => !s.prerequisite).map((s) => <option key={s.id} value={s.id}>{s.short}</option>)}</select></label>
        {suggestions.length > 0 && <p className="small">Belki şu kartlar yardımcı olur: {suggestions.map((w) => <span key={w.id} className="chip">{w.title}</span>)} <span className="muted">(Neden kartları → Bana farklı şekilde anlat)</span></p>}
        <button className="btn primary" disabled={!text.trim()} onClick={() => { update((s) => { s.notes.unshift({ id: String(Date.now()), t: Date.now(), text: text.trim(), skill: skill || undefined, shared: false }); }); setText(''); }}>Kaydet</button>
      </div>
      {state.notes.map((n) => (
        <div key={n.id} className="card">
          <p>{n.text}</p>
          <div className="row between small muted">
            <span>{new Date(n.t).toLocaleDateString('tr-TR')}{n.skill ? ` · ${skillById(n.skill).short}` : ''}</span>
            <span>
              <label><input type="checkbox" checked={n.shared} onChange={() => update((s) => { const x = s.notes.find((y) => y.id === n.id)!; x.shared = !x.shared; })} /> Ebeveynle paylaş</label>
              <button className="btn link" onClick={() => update((s) => { s.notes = s.notes.filter((y) => y.id !== n.id); })}>Sil</button>
            </span>
          </div>
        </div>
      ))}
    </Page>
  );
}

// ---------------- Ayarlar ----------------
export function SettingsScreen() {
  const { state, update, go, cloud } = useApp();
  const [msg, setMsg] = useState('');
  const [dump, setDump] = useState<string | null>(null);
  const [paste, setPaste] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const st = state.settings;
  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `matematik-atolyesi-yedek.json`; a.click(); } catch { /* bazı gömülü görünümlerde indirme kapalı */ }
    setDump(JSON.stringify(state));
  };
  const importText = (t: string) => { try { const s = JSON.parse(t); if (!s.attempts) throw 0; update((cur) => Object.assign(cur, { ...defaultState(), ...s })); setMsg('Yedek yüklendi.'); setPaste(''); } catch { setMsg('Bu metin okunamadı.'); } };
  const importData = (f: File) => f.text().then(importText);
  return (
    <Page title="Ayarlar">
      <AccountCard />
      <div className="card">
        <label className="field">Uygulamanın adı<input value={st.appName} onChange={(e) => update((s) => { s.settings.appName = e.target.value; })} /></label>
        <label className="field">Görünüm<select value={st.theme} onChange={(e) => update((s) => { s.settings.theme = e.target.value as any; })}><option value="auto">Cihaza göre</option><option value="light">Açık</option><option value="dark">Karanlık</option></select></label>
        <label className="field">Yazı boyutu <b>{Math.round(st.fontScale * 100)}%</b><input type="range" min={0.9} max={1.4} step={0.05} value={st.fontScale} onChange={(e) => update((s) => { s.settings.fontScale = +e.target.value; })} /></label>
        <label className="check"><input type="checkbox" checked={st.reduceMotion} onChange={() => update((s) => { s.settings.reduceMotion = !s.settings.reduceMotion; })} /> Hareketi azalt</label>
      </div>
      <div className="card">
        <h3>Ses</h3>
        <label className="field">Sesli okuma hızı <b>{(st.ttsRate ?? 1).toFixed(1)}×</b><input type="range" min={0.7} max={1.3} step={0.1} value={st.ttsRate ?? 1} onChange={(e) => update((s) => { s.settings.ttsRate = +e.target.value; })} /></label>
        <label className="check"><input type="checkbox" checked={!!st.autoRead} onChange={() => update((s) => { s.settings.autoRead = !s.settings.autoRead; })} /> Sorular açılınca otomatik sesli oku</label>
        <p className="small muted">Sesli okuma ve konuşarak yazma cihazının kendi özellikleridir; ses kaydı hiçbir yere gönderilmez. Konuşarak yazma çalışmazsa klavyedeki 🎤 tuşunu kullanabilirsin.</p>
        <button className="btn ghost" onClick={() => go({ name: 'feedback' })}>Geri bildirimlerim ({state.feedback.length})</button>
      </div>
      <div className="card">
        <h3>Gizlilik</h3>
        <label className="check"><input type="checkbox" checked={st.shareReflections} onChange={() => update((s) => { s.settings.shareReflections = !s.settings.shareReflections; })} /> Ders sonu değerlendirmelerimi ebeveyn ekranında paylaş</label>
        {cloud.status === 'ready' && cloud.me
          ? <p className="small muted">İlerlemen aile hesabına (yalnızca sen, annen ve baban) yedeklenir; böylece başka cihazdan da devam edebilirsin. Paylaşmadığın notların ve değerlendirmelerin yalnızca bu cihazda kalır. Fotoğrafla soru gönderdiğinde ya da yapay zekâya sorduğunda yalnızca soru ve senin yazdığın kısa not, çözüm için yapay zekâya (Anthropic Claude) gider; adın ve kişisel bilgilerin gönderilmez. Reklam ve izleme yoktur.</p>
          : <p className="small muted">Tüm veriler yalnızca bu cihazda, bu tarayıcıda tutulur. Hiçbir sunucuya, reklam ya da izleme servisine gönderilmez.</p>}
        <button className="btn ghost" onClick={() => go({ name: 'parent' })}>Ebeveyn görünümünü aç</button>
      </div>
      <div className="card">
        <h3>Yedek</h3>
        <p className="small muted">Başka bir cihaza geçmek için yedeği dışa aktar, diğer cihazda içe aktar.</p>
        <div className="actions">
          <button className="btn" onClick={exportData}>Dışa aktar</button>
          <label className="btn">İçe aktar<input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} /></label>
          {!confirmReset ? <button className="btn danger" onClick={() => setConfirmReset(true)}>Sıfırla</button>
            : <><span className="small">Tüm ilerleme silinecek, geri alınamaz.</span><button className="btn danger" onClick={() => { update((s) => Object.assign(s, defaultState())); setConfirmReset(false); setMsg('Sıfırlandı.'); }}>Evet, sıfırla</button><button className="btn ghost" onClick={() => setConfirmReset(false)}>Vazgeç</button></>}
        </div>
        {dump && <><p className="small muted">İndirme başlamadıysa bu metni kopyalayıp bir yere kaydet:</p><textarea className="dump" readOnly rows={3} value={dump} /><button className="btn small" onClick={() => { try { navigator.clipboard.writeText(dump); setMsg('Kopyalandı.'); } catch { setMsg('Kopyalanamadı; metni elle seç.'); } }}>Kopyala</button></>}
        <label className="field">…ya da yedek metnini buraya yapıştır<textarea rows={2} value={paste} onChange={(e) => setPaste(e.target.value)} /></label>
        {paste.trim() && <button className="btn small" onClick={() => importText(paste)}>Yapıştırılan yedeği yükle</button>}
        {msg && <p className="small">{msg}</p>}
      </div>
      <div className="card soft small"><p>Sürüm {fixes.version} · {fixes.changelog[fixes.changelog.length - 1]?.notes} · 6 ders · {lessons.length} mikro ders. İçerik MEB 8. sınıf öğretim programlarına göre hazırlanmıştır.</p></div>
    </Page>
  );
}
