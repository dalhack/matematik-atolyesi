import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './styles.css';
import { AppProvider, useApp } from './app';
import { Home, Welcome, Today } from './screens/Home';
import { Diagnostic, DiagResult } from './screens/Diagnostic';
import { LessonList, LessonPlayer } from './screens/Lesson';
import { FirstStepWorkshop, DetectiveScreen, LGSScreen, ReviewScreen, StoriesScreen, ExplainScreen, SkillScreen } from './screens/Practice';
import { MapScreen, ProgressScreen, ParentScreen, NotesScreen, SettingsScreen } from './screens/Progress';
import { NotebookScreen } from './screens/Notebook';
import { LoginScreen, AskScreen, ParentHome } from './screens/Cloud';

function Router() {
  const { screen, cloud, viewer } = useApp();
  if (cloud.status === 'signedOut') return <LoginScreen />;
  if (cloud.status === 'loading') return <div className="page"><main><div className="card center"><p className="muted">Açılıyor…</p></div></main></div>;
  if (cloud.status === 'ready' && !cloud.me) return <div className="page"><main><div className="card"><p>Bu hesap bir aileye bağlı değil.</p><button className="btn" onClick={() => cloud.signOut()}>Çıkış yap</button></div></main></div>;
  switch (screen.name) {
    case 'home': return viewer ? <ParentHome /> : <Home />;
    case 'ask': return <AskScreen />;
    case 'welcome': return <Welcome />;
    case 'today': return <Today />;
    case 'diagnostic': return <Diagnostic />;
    case 'diagResult': return <DiagResult />;
    case 'lessons': return <LessonList />;
    case 'lesson': return <LessonPlayer key={screen.id} id={screen.id} />;
    case 'firststep': return <FirstStepWorkshop />;
    case 'detective': return <DetectiveScreen />;
    case 'lgs': return <LGSScreen />;
    case 'review': return <ReviewScreen />;
    case 'stories': return <StoriesScreen />;
    case 'explain': return <ExplainScreen skill={screen.skill} />;
    case 'skill': case 'practice': return <SkillScreen key={'id' in screen ? screen.id : screen.skill} id={'id' in screen ? screen.id : screen.skill} />;
    case 'map': return <MapScreen />;
    case 'progress': return <ProgressScreen />;
    case 'parent': return <ParentScreen />;
    case 'notes': return <NotesScreen />;
    case 'settings': return <SettingsScreen />;
    case 'notebook': return <NotebookScreen />;
  }
}

createRoot(document.getElementById('root')!).render(<AppProvider><Router /></AppProvider>);

// Kendi adresinde yayınlandığında: çevrimdışı çalışma + her açılışta en yeni sürüm (Claude önizlemesinde devre dışı)
try {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !/claude\.(ai|site|com)|claudeusercontent/.test(location.hostname)) {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => undefined); });
    }).catch(() => undefined);
  }
} catch { /* desteklenmiyor */ }
