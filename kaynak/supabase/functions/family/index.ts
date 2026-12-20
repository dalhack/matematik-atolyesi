// Ebeveyn işlemleri: öğrenci şifresini sıfırlama. Yalnızca ebeveyn rolündeki kullanıcı çağırabilir.
import { createClient } from 'npm:@supabase/supabase-js@2';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { data: u } = await admin.auth.getUser((req.headers.get('Authorization') ?? '').replace('Bearer ', ''));
    if (!u?.user) return json({ error: 'Giriş gerekli' }, 401);
    const { data: me } = await admin.from('members').select('family_id, role').eq('user_id', u.user.id).single();
    if (!me || me.role !== 'parent') return json({ error: 'Yalnızca ebeveyn' }, 403);
    const body = await req.json();
    if (body.action === 'reset_student_password') {
      if (typeof body.password !== 'string' || body.password.length < 8) return json({ error: 'Şifre en az 8 karakter olmalı' }, 400);
      const { data: st } = await admin.from('members').select('user_id').eq('family_id', me.family_id).eq('role', 'student').eq('user_id', body.student_id).single();
      if (!st) return json({ error: 'Öğrenci bulunamadı' }, 404);
      const { error } = await admin.auth.admin.updateUserById(st.user_id, { password: body.password });
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }
    return json({ error: 'Bilinmeyen işlem' }, 400);
  } catch (e) { return json({ error: String((e as Error).message ?? e) }, 500); }
});
