import { useCallback, useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { sb, cloudEnabled, isPreview } from './client';
import { mergeStates, normalize, shareableCopy, type State } from '../engine/store';

export interface Member { user_id: string; family_id: string; role: 'parent' | 'student'; display_name: string }
export type CloudStatus = 'off' | 'loading' | 'signedOut' | 'ready';
export type SyncStatus = 'idle' | 'saving' | 'saved' | 'offline' | 'error';
export interface Cloud {
  enabled: boolean; status: CloudStatus; session: Session | null; me: Member | null; student: Member | null;
  sync: SyncStatus; lastSync: number | null; signOut: () => Promise<void>; refresh: () => Promise<void>;
}

/**
 * Aile hesabı ve senkronizasyon.
 * - Öğrenci: ilerleme cihazda tutulur ve birkaç saniye içinde aile hesabına yedeklenir (paylaşılmayan notlar hariç).
 * - Ebeveyn: Ela'nın son yedeğini salt okunur olarak görür; kendi cihazına bir şey yazılmaz.
 */
export function useCloud(state: State, replaceState: (s: State) => void): Cloud {
  const [status, setStatus] = useState<CloudStatus>(cloudEnabled ? 'loading' : 'off');
  const [session, setSession] = useState<Session | null>(null);
  const [me, setMe] = useState<Member | null>(null);
  const [student, setStudent] = useState<Member | null>(null);
  const [sync, setSync] = useState<SyncStatus>('idle');
  const [lastSync, setLastSync] = useState<number | null>(null);
  const pulled = useRef(false);
  const stateRef = useRef(state); stateRef.current = state;
  const lastPushed = useRef(0);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => { setSession(data.session); if (!data.session) setStatus('signedOut'); });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => { setSession(s); if (!s) { setStatus('signedOut'); setMe(null); setStudent(null); pulled.current = false; } });
    return () => sub.subscription.unsubscribe();
  }, []);

  const pull = useCallback(async (m: Member, st: Member | null) => {
    if (!sb || !st) return;
    const { data, error } = await sb.from('snapshots').select('state, client_updated_at').eq('student_id', st.user_id).maybeSingle();
    if (error) { setSync(navigator.onLine === false ? 'offline' : 'error'); return; }
    if (m.role === 'parent') { if (data?.state) replaceState(normalize(data.state)); setLastSync(data ? Date.parse(data.client_updated_at) : null); return; }
    if (data?.state) {
      const remote = normalize(data.state);
      if (remote.updatedAt !== stateRef.current.updatedAt) replaceState(mergeStates(stateRef.current, remote));
    }
    setLastSync(Date.now());
  }, [replaceState]);

  const loadMembership = useCallback(async () => {
    if (!sb || !session) return;
    const { data: mine } = await sb.from('members').select('user_id, family_id, role, display_name').eq('user_id', session.user.id).maybeSingle();
    if (!mine) { setMe(null); setStatus('ready'); return; }
    const { data: all } = await sb.from('members').select('user_id, family_id, role, display_name').eq('family_id', mine.family_id);
    const st = (all ?? []).find((x: Member) => x.role === 'student') ?? null;
    setMe(mine as Member); setStudent(st as Member | null);
    await pull(mine as Member, st as Member | null);
    pulled.current = true;
    setStatus('ready');
  }, [session, pull]);

  useEffect(() => { if (session) { setStatus('loading'); loadMembership(); } }, [session?.user.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const push = useCallback(async () => {
    const s = stateRef.current;
    if (!sb || !me || me.role !== 'student' || isPreview || !pulled.current || s.updatedAt === lastPushed.current) return;
    setSync('saving');
    const { error } = await sb.from('snapshots').upsert({ student_id: me.user_id, family_id: me.family_id, state: shareableCopy(s), client_updated_at: new Date(s.updatedAt || Date.now()).toISOString() });
    if (error) { setSync(navigator.onLine === false ? 'offline' : 'error'); return; }
    lastPushed.current = s.updatedAt; setSync('saved'); setLastSync(Date.now());
  }, [me]);

  // Öğrenci: değişiklikten 4 sn sonra yedekle
  useEffect(() => {
    if (!me || me.role !== 'student' || !pulled.current) return;
    const h = setTimeout(push, 4000);
    return () => clearTimeout(h);
  }, [state.updatedAt, me, push]);

  // Uygulama arka plana geçince hemen yedekle; öne gelince yenilerini çek; internet gelince yeniden dene
  useEffect(() => {
    if (!me) return;
    const vis = () => { if (document.visibilityState === 'hidden') push(); else pull(me, student); };
    const online = () => { push(); pull(me, student); };
    document.addEventListener('visibilitychange', vis); window.addEventListener('online', online);
    return () => { document.removeEventListener('visibilitychange', vis); window.removeEventListener('online', online); };
  }, [me, student, push, pull]);

  const signOut = async () => { if (me?.role === 'student') await push(); await sb?.auth.signOut(); };
  const refresh = async () => { if (me) await pull(me, student); };
  return { enabled: cloudEnabled, status, session, me, student, sync, lastSync, signOut, refresh };
}
