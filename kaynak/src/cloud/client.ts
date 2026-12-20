import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Herkese açık (istemci) bağlantı bilgileri. Gizli anahtar DEĞİLDİR: veriye erişim satır düzeyi güvenlik kurallarıyla sınırlıdır.
// Anthropic API anahtarı istemcide yoktur; yalnızca sunucudaki 'ai' fonksiyonunda gizli değişken olarak durur.
export const SUPABASE_URL = 'https://pmsqiewvzjmwigbikpoc.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_4AWaLx4MIRwywUvNHlxQig_8CWhUloY';
export const STUDENT_DOMAIN = 'ogrenci.korhanturgut.com';
export const HOME_URL = 'https://matematik.korhanturgut.com';

const host = typeof location !== 'undefined' ? location.hostname : '';
/** Claude önizlemesinde ve dosya olarak açıldığında bulut kapalıdır; uygulama tamamen cihazda çalışır. */
export const cloudEnabled = typeof location !== 'undefined' && /^https?:$/.test(location.protocol)
  && !/claude\.(ai|site|com)|claudeusercontent|anthropic/.test(host)
  && !new URLSearchParams(location.search).has('yerel');

export const sb: SupabaseClient | null = cloudEnabled
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'ela-atolye-auth' } })
  : null;

/** "ela" gibi bir kullanıcı adını hesabın e-posta adresine çevirir; e-posta yazıldıysa olduğu gibi bırakır. */
export const toEmail = (u: string) => (u.includes('@') ? u.trim().toLowerCase() : `${u.trim().toLowerCase().replace(/\s+/g, '')}@${STUDENT_DOMAIN}`);

export interface AiReply<T = any> { data?: T; error?: string; blocked?: boolean; cap?: number; spend?: number }

/** Sunucudaki yapay zekâ fonksiyonunu çağırır (anahtar sunucuda). */
export async function callAi<T = any>(action: string, body: Record<string, unknown> = {}): Promise<AiReply<T>> {
  if (!sb) return { error: 'Bu sürümde yapay zekâ kapalı.' };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { error: 'İnternet bağlantısı yok. Bağlanınca tekrar dene.' };
  const { data, error } = await sb.functions.invoke('ai', { body: { action, ...body } });
  if (!error) return { data };
  let j: any = null;
  try { j = await (error as any).context?.json?.(); } catch { /* */ }
  if (j?.blocked) return { blocked: true, cap: j.cap, spend: j.spend, error: j.message };
  return { error: j?.error ?? j?.message ?? 'Yapay zekâya şu an ulaşılamadı. Biraz sonra tekrar dene.' };
}

/** /onizleme/ altında açılan önizleme sürümü: Ela'nın verisine yazmaz, yalnızca bakmak içindir. */
export const isPreview = typeof location !== 'undefined' && location.pathname.includes('/onizleme');
