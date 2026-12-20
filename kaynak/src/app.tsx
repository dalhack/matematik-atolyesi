import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { load, save, type State, type Attempt } from './engine/store';
import { notebook, registerNotebookEntries, fixes } from './content';
import type { SubjectId } from './content/types';
import { useCloud, type Cloud } from './cloud/useCloud';

export type Screen =
  | { name: 'home' } | { name: 'welcome' } | { name: 'diagnostic' } | { name: 'diagResult' }
  | { name: 'today' } | { name: 'map'; subject?: SubjectId } | { name: 'skill'; id: string }
  | { name: 'lessons'; subject?: SubjectId } | { name: 'lesson'; id: string }
  | { name: 'subject'; id: SubjectId } | { name: 'subjDiag'; id: SubjectId } | { name: 'mix'; subject?: SubjectId } | { name: 'deneme' }
  | { name: 'match'; subject?: SubjectId } | { name: 'collection'; subject?: SubjectId } | { name: 'feedback' }
  | { name: 'firststep' } | { name: 'detective' } | { name: 'explain'; skill?: string }
  | { name: 'stories' } | { name: 'review' } | { name: 'lgs'; subject?: SubjectId } | { name: 'progress' }
  | { name: 'notes' } | { name: 'parent' } | { name: 'settings' } | { name: 'practice'; skill: string } | { name: 'notebook' } | { name: 'ask' } | { name: 'account' };

interface AppCtx {
  state: State;
  update: (fn: (s: State) => void) => void;
  addAttempt: (a: Omit<Attempt, 't'>) => void;
  screen: Screen;
  go: (s: Screen) => void;
  back: () => void;
  saved: boolean;
  cloud: Cloud;
  /** Ebeveyn Ela'nın verisini görüntülüyor: değişiklikler kaydedilmez */
  viewer: boolean;
}
const Ctx = createContext<AppCtx>(null!);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(() => { const s = load(); registerNotebookEntries(s.aiNotebook); return s; });
  const replaceState = useCallback((s: State) => { registerNotebookEntries(s.aiNotebook); setState(s); }, []);
  const cloud = useCloud(state, replaceState);
  const viewer = cloud.me?.role === 'parent';
  const [saved, setSaved] = useState(true);
  const [stack, setStack] = useState<Screen[]>(() => [state.diagnosticDone || state.attempts.length || state.updatedAt > 0 ? { name: 'home' } : { name: 'welcome' }]);
  const first = useRef(true);
  // Yeni hata defteri kayıtlarını bir kez tekrar planına ekle (ilk tekrar hemen)
  useEffect(() => {
    const fresh = notebook.entries.filter((e) => !(state.notebookSeen ?? []).includes(e.id));
    if (!fresh.length) return;
    setState((prev) => {
      const next: State = structuredClone(prev);
      next.notebookSeen = [...(next.notebookSeen ?? []), ...fresh.map((e) => e.id)];
      fresh.forEach((e) => { const r = next.review[e.skill]; next.review[e.skill] = r ? { ...r, due: Math.min(r.due, Date.now()) } : { stage: 0, due: Date.now(), history: [] }; });
      return next;
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (first.current) { first.current = false; return; } if (cloud.me?.role === 'parent') return; setSaved(save(state)); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { registerNotebookEntries(state.aiNotebook); }, [state.aiNotebook]);
  // Düzeltilen soruları yeniden aç
  useEffect(() => {
    const fixed = (state.adapt?.hidden ?? []).filter((id) => fixes.fixedItems.includes(id));
    if (fixed.length) setState((prev) => ({ ...prev, adapt: { ...prev.adapt, hidden: prev.adapt.hidden.filter((id) => !fixes.fixedItems.includes(id)) }, updatedAt: Date.now() }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const update = useCallback((fn: (s: State) => void) => setState((prev) => { const next: State = structuredClone(prev); fn(next); next.updatedAt = Date.now(); return next; }), []);
  const addAttempt = useCallback((a: Omit<Attempt, 't'>) => update((s) => { s.attempts.push({ ...a, t: Date.now() }); }), [update]);
  const go = (s: Screen) => { setStack((st) => (s.name === 'home' ? [s] : [...st, s])); try { window.scrollTo({ top: 0 }); } catch { /* */ } };
  const back = () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : [{ name: 'home' }]));
  const screen = stack[stack.length - 1];
  // Ayarları sayfaya uygula
  useEffect(() => {
    const root = document.documentElement;
    const dark = state.settings.theme === 'dark' || (state.settings.theme === 'auto' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.motion = state.settings.reduceMotion ? 'reduce' : 'full';
    root.style.setProperty('--font-scale', String(state.settings.fontScale));
    document.title = state.settings.appName;
  }, [state.settings]);
  return <Ctx.Provider value={{ state, update, addAttempt, screen, go, back: () => { back(); window.scrollTo?.({ top: 0 }); }, saved, cloud, viewer }}>{children}</Ctx.Provider>;
}
