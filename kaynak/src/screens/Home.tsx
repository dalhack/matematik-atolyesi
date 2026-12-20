import { useApp } from '../app';
import { Page } from '../components/Layout';
import { route, dueReviews, masteryLabel, recurringErrors, firstStepSupport } from '../engine/adaptive';
import { skillById, lessons, microLessons, errorTypeLabel, lessonById, unitOf } from '../content';
import { lessonKeys } from './Lesson';
import { Tex } from '../components/Tex';

const TILES: { key: string; title: string; desc: string; screen: any; icon: string }[] = [
  { key: 'today', title: 'Bugün ne öğrenelim?', desc: 'Sana göre küçük bir öneri', screen: { name: 'today' }, icon: '☀' },
  { key: 'map', title: 'Konu haritam', desc: 'Hangi konu neye dayanıyor?', screen: { name: 'map' }, icon: '⌖' },
  { key: 'lessons', title: 'Birlikte öğrenelim', desc: 'Adım adım mikro dersler', screen: { name: 'lessons' }, icon: '✎' },
  { key: 'firststep', title: 'İlk adımı bul', desc: 'Çözmeden, sadece başlamayı çalış', screen: { name: 'firststep' }, icon: '➜' },
  { key: 'notebook', title: 'Hata defterim', desc: 'Çözemediğin sınav soruları ve sana özel anlatımlar', screen: { name: 'notebook' }, icon: '✐' },
  { key: 'ask', title: 'Soru gönder', desc: 'Çözemediğin sorunun fotoğrafını çek, çözümü deftere gelsin', screen: { name: 'ask' }, icon: '📷' },
  { key: 'detective', title: 'Hata dedektifi', desc: 'Hatalı çözümlerde hatayı yakala', screen: { name: 'detective' }, icon: '⌕' },
  { key: 'explain', title: 'Bana farklı şekilde anlat', desc: 'Başka bir yoldan bak', screen: { name: 'explain' }, icon: '⟳' },
  { key: 'stories', title: 'Manga ve hikâye modu', desc: 'Kısa, özgün hikâyeler', screen: { name: 'stories' }, icon: '▦' },
  { key: 'review', title: 'Tekrar zamanı', desc: 'Unutmadan önce kısa hatırlatma', screen: { name: 'review' }, icon: '↻' },
  { key: 'lgs', title: 'LGS hazırlığı', desc: 'Yeni nesil, çok adımlı sorular', screen: { name: 'lgs' }, icon: '◆' },
  { key: 'progress', title: 'Gelişimim', desc: 'Neyi nasıl yapabildiğin', screen: { name: 'progress' }, icon: '↗' },
  { key: 'notes', title: 'Aklıma takılanlar', desc: 'Sorularını ve notlarını yaz', screen: { name: 'notes' }, icon: '?' },
];

export function Home() {
  const { state, go, cloud } = useApp();
  const due = dueReviews(state);
  const tiles = TILES.filter((t) => t.key !== 'ask' || (cloud.status === 'ready' && cloud.me?.role === 'student'));
  const last = state.lastLesson ? lessonById(state.lastLesson.id) : undefined;
  const lastProg = last ? state.lessonProgress[last.id] : undefined;
  const resume = last && lastProg && !lastProg.done ? last : undefined;
  return (
    <Page title={state.settings.appName} sub="8. sınıf LGS matematiği · 12 konu">
      {!cloud.enabled && /claude/.test(location.hostname) && (
        <div className="card highlight">
          <h3>Atölye taşındı: matematik.korhanturgut.com</h3>
          <p className="small">Yeni adreste soruların fotoğrafını gönderebilir, yapay zekâ öğretmene sorabilirsin; ilerlemen de her cihazda kalır. Safari'de <b>matematik.korhanturgut.com</b> adresini aç, Paylaş → <b>Ana Ekrana Ekle</b> de. Kullanıcı adın: <b>ela</b>.</p>
          <p className="small muted">Buradaki ilerlemeni taşımak için: Ayarlar → Dışa aktar → Kopyala; yeni adreste Ayarlar → yedek metnini yapıştır.</p>
        </div>
      )}
      {resume && (
        <button className="card highlight clickable resume" onClick={() => go({ name: 'lesson', id: resume.id })}>
          <span className="small muted">Kaldığın yerden devam · {unitOf(resume.skill).short}</span>
          <span className="resume-title">{resume.title}</span>
          <span className="small">{lessonKeys(resume).length - (lastProg?.step ?? 0)} adım kaldı →</span>
        </button>
      )}
      {!resume && state.diagnosticDone && (
        <button className="card highlight clickable resume" onClick={() => go({ name: 'today' })}>
          <span className="small muted">Bugün</span>
          <span className="resume-title">Bugün ne öğrenelim?</span>
          <span className="small">Sana göre kısa bir öneri →</span>
        </button>
      )}
      {!state.diagnosticDone && (
        <div className="card highlight">
          <h2>Kısa bir keşif turu (kareköklü ifadeler)</h2>
          <p>Not yok, süre yok. Neyi zaten bildiğini görüp gereksiz tekrarı atlamamıza yardım eder. Bilmediğin bir soruda "Bunu henüz öğrenmedim" demen tamamen normal.</p>
          <button className="btn primary" onClick={() => go({ name: 'diagnostic' })}>Keşfe başla (≈10 dk)</button>
        </div>
      )}
      {due.length > 0 && (
        <button className="card notice clickable" onClick={() => go({ name: 'review' })}>
          <b>Tekrar zamanı:</b> {due.map((d) => skillById(d).short).join(', ')} — 2–3 kısa soru.
        </button>
      )}
      <div className="tiles">
        {tiles.map((t) => (
          <button key={t.key} className="tile" onClick={() => go(t.screen)}>
            <span className="tile-icon" aria-hidden>{t.icon}</span>
            <span className="tile-title">{t.title}</span>
            <span className="tile-desc">{t.desc}</span>
          </button>
        ))}
      </div>
      <p className="small muted center">İstediğin zaman mola verebilirsin; kaldığın yer kaydedilir.</p>
    </Page>
  );
}

export function Welcome() {
  const { state, update, go } = useApp();
  return (
    <Page title="Merhaba Ela" sub="Burası senin matematik atölyen">
      <div className="card">
        <p>Bu atölye, kuralları ezberletmek için değil, <b>neden öyle olduklarını</b> görmen için hazırlandı. Her kuralın arkasında bir "neden?" kartı, her soruda kademeli ipuçları ve "Bana farklı şekilde anlat" düğmesi var.</p>
        <p>İlk konu: <b>kareköklü ifadeler</b>.</p>
        <label className="field">Atölyenin adı (istersen değiştir)
          <input value={state.settings.appName} onChange={(e) => update((s) => { s.settings.appName = e.target.value || "Ela'nın Matematik Atölyesi"; })} />
        </label>
        <label className="field">Köklü sayılarda kendini şu an kaç görüyorsun? <b>{state.selfRating0}/10</b>
          <input type="range" min={0} max={10} value={state.selfRating0} onChange={(e) => update((s) => { s.selfRating0 = +e.target.value; })} />
        </label>
        <p className="small muted">Bu puan bir not değil. Zamanla kendi değerlendirmen ile yaptıklarını yan yana göreceksin.</p>
        <div className="actions">
          <button className="btn primary" onClick={() => go({ name: 'diagnostic' })}>Keşif turuna başla</button>
          <button className="btn ghost" onClick={() => go({ name: 'home' })}>Önce etrafa bakayım</button>
        </div>
      </div>
    </Page>
  );
}

export function Today() {
  const { state, go } = useApp();
  const due = dueReviews(state);
  const r = route(state);
  const next = r.find((x) => x.unlocked && x.status !== 'ustalasti' && x.hasLesson && !state.lessonProgress[skillById(x.skill).lessonId!]?.done)
    ?? r.find((x) => x.unlocked && x.status !== 'ustalasti' && x.hasLesson);
  const rec = recurringErrors(state.attempts);
  const fs = firstStepSupport(state.attempts);
  const micro = rec.length ? microLessons.find((m) => m.errorType === rec[0]) : null;
  const suggestions: { title: string; why: string; action: () => void; cta: string }[] = [];
  if (!state.diagnosticDone) suggestions.push({ title: 'Keşif turu', why: 'Nereden başlayacağımızı birlikte görelim.', action: () => go({ name: 'diagnostic' }), cta: 'Başla' });
  if (due.length) suggestions.push({ title: 'Tekrar', why: `${due.map((d) => skillById(d).short).join(', ')} için tekrar zamanı geldi. Hatırlamaya çalışmak, yeniden okumaktan daha kalıcıdır.`, action: () => go({ name: 'review' }), cta: 'Tekrar et' });
  if (micro) suggestions.push({ title: `Mini ders: ${micro.title}`, why: `Son denemelerde birkaç kez "${errorTypeLabel[micro.errorType]}" türünde hata görüldü.`, action: () => go({ name: 'detective' }), cta: 'Aç' });
  if (next) { const l = lessons.find((x) => x.skill === next.skill)!; const p = state.lessonProgress[l.id]; suggestions.push({ title: l.title, why: `${skillById(next.skill).kazanim} · ${masteryLabel[next.status]}${p && !p.done ? ' · kaldığın yerden devam' : ''}`, action: () => go({ name: 'lesson', id: l.id }), cta: p && !p.done ? 'Devam et' : 'Derse başla' }); }
  else { const n2 = r.find((x) => x.unlocked && x.status !== 'ustalasti' && !x.hasLesson); if (n2) suggestions.push({ title: skillById(n2.skill).title, why: 'Bu konu için neden kartları ve alıştırmalar hazır; tam mikro ders bir sonraki sürümde.', action: () => go({ name: 'skill', id: n2.skill }), cta: 'Aç' }); }
  if (fs.level > 0) suggestions.push({ title: 'İlk adım atölyesi (3 soru)', why: 'Bir soruya başlamak ayrı bir beceri; sadece başlangıcı çalışacağız.', action: () => go({ name: 'firststep' }), cta: 'Başla' });
  return (
    <Page title="Bugün ne öğrenelim?" sub="Zorunlu hedef yok — birini seç ya da hiçbirini">
      {suggestions.slice(0, 3).map((s, i) => (
        <div key={i} className="card">
          <h3>{s.title}</h3>
          <Tex as="p" className="muted">{s.why}</Tex>
          <button className={`btn ${i === 0 ? 'primary' : ''}`} onClick={s.action}>{s.cta}</button>
        </div>
      ))}
    </Page>
  );
}
