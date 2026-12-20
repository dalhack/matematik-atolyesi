import { useEffect, useRef } from 'react';
import { useApp, type Screen } from '../app';
import { sb, isPreview } from './client';
import { isSpeaking } from '../voice/speech';

/**
 * Çalışma oturumu kaydı (yalnızca öğrenci hesabında).
 * Ne kaydedilir: oturumun başlangıcı, son etkin anı, etkin süre (saniye) ve hangi ekranlarda kaç saniye geçtiği.
 * Ne kaydedilmez: yazılan metinler, notlar, ses, konum. Ekran açık ama 2 dakikadır dokunulmuyorsa süre sayılmaz.
 * 10 dakikadan uzun aradan sonra yeni oturum başlar.
 */
export const TICK_MS = 30_000;
export const IDLE_MS = 120_000;
export const NEW_SESSION_MS = 600_000;

export function screenKey(s: Screen): string {
  const a = s as any;
  const extra = a.id ?? a.subject ?? a.skill;
  return extra ? `${s.name}:${extra}` : s.name;
}

export function deviceLabel(ua: string): string {
  if (/iPad/.test(ua)) return 'iPad';
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'Android telefon' : 'Android tablet';
  if (/Macintosh/.test(ua)) return 'Mac';
  if (/Windows/.test(ua)) return 'Windows';
  return 'Diğer';
}

const uuid = () => (crypto as any).randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16); });

interface Sess { id: string; started: number; last: number; secs: number; screens: Record<string, number>; inserted: boolean }

export function ActivityTracker() {
  const { cloud, screen } = useApp();
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const lastInput = useRef(Date.now());
  const sess = useRef<Sess | null>(null);
  const me = cloud.status === 'ready' && cloud.me?.role === 'student' ? cloud.me : null;

  useEffect(() => { lastInput.current = Date.now(); }, [screen]);

  useEffect(() => {
    if (!sb || !me || isPreview) return;
    const client = sb;
    const mark = () => { lastInput.current = Date.now(); };
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
    evs.forEach((e) => window.addEventListener(e, mark, { passive: true }));

    const flush = async () => {
      const s = sess.current; if (!s) return;
      const row = { id: s.id, student_id: me.user_id, family_id: me.family_id, started_at: new Date(s.started).toISOString(), last_active_at: new Date(s.last).toISOString(), active_seconds: Math.min(86400, Math.round(s.secs)), screens: s.screens, device: deviceLabel(navigator.userAgent) };
      const { error } = s.inserted ? await client.from('activity').update(row).eq('id', s.id) : await client.from('activity').insert(row);
      if (!error) s.inserted = true;
    };

    const tick = () => {
      const now = Date.now();
      const active = document.visibilityState === 'visible' && (now - lastInput.current < IDLE_MS || isSpeaking());
      if (!active) return;
      if (!sess.current || now - sess.current.last > NEW_SESSION_MS) sess.current = { id: uuid(), started: now, last: now, secs: 0, screens: {}, inserted: false };
      const s = sess.current;
      const add = Math.min(TICK_MS, now - s.last) / 1000 || TICK_MS / 1000 / 2;
      s.secs += add; s.last = now;
      const k = screenKey(screenRef.current); s.screens[k] = Math.round((s.screens[k] ?? 0) + add);
      void flush();
    };

    tick();
    const iv = window.setInterval(tick, TICK_MS);
    const vis = () => { if (document.visibilityState === 'hidden') void flush(); else { mark(); tick(); } };
    document.addEventListener('visibilitychange', vis);
    return () => { window.clearInterval(iv); document.removeEventListener('visibilitychange', vis); evs.forEach((e) => window.removeEventListener(e, mark)); void flush(); };
  }, [me?.user_id]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
