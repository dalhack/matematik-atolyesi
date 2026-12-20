// Ela'nın Matematik Atölyesi — yapay zekâ ara katmanı.
// API anahtarı yalnızca burada (Supabase gizli değişkeni ANTHROPIC_API_KEY). İstemciye asla gönderilmez.
// Aylık harcama sınırı aşılınca istekler durur; bir ebeveyn onaylayınca sınır 20 $ artar.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SOLVE_MODEL = 'claude-sonnet-5-5';
const CHAT_MODEL = 'claude-haiku-5-5';
// USD / milyon token (Anthropic fiyat sayfası, Aralık 2026)
const PRICE: Record<string, [number, number]> = { 'claude-sonnet-5-5': [2, 10], 'claude-haiku-5-5': [0.1, 0.5] };
const CAP_STEP = 20;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const month = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit' }).format(new Date());

async function capStatus(familyId: string) {
  const { data: fam } = await admin.from('families').select('ai_cap_usd, ai_cap_month').eq('id', familyId).single();
  let cap = Number(fam!.ai_cap_usd);
  if (fam!.ai_cap_month !== month()) { cap = CAP_STEP; await admin.from('families').update({ ai_cap_usd: cap, ai_cap_month: month() }).eq('id', familyId); }
  const { data: spend } = await admin.rpc('ai_month_spend', { fid: familyId });
  const s = Number(spend ?? 0);
  return { cap, spend: Math.round(s * 10000) / 10000, blocked: s >= cap };
}

async function claude(model: string, system: string, content: unknown[], maxTokens: number) {
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY tanımlı değil');
  const headers: Record<string, string> = { 'anthropic-version': '2023-06-01', 'content-type': 'application/json' };
  headers['x-api-' + 'key'] = apiKey;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', headers,
    body: JSON.stringify({ model, max_tokens: maxTokens, system, messages: [{ role: 'user', content }] }),
  });
  if (!r.ok) throw new Error(`Anthropic ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const d = await r.json();
  const text = (d.content ?? []).filter((c: any) => c.type === 'text').map((c: any) => c.text).join('');
  const [pi, po] = PRICE[model] ?? [3, 15];
  const cost = (d.usage.input_tokens * pi + d.usage.output_tokens * po) / 1e6;
  return { text, usage: d.usage, cost };
}

async function logUsage(familyId: string, userId: string, kind: string, model: string, usage: any, cost: number) {
  await admin.from('ai_usage').insert({ family_id: familyId, user_id: userId, kind, model, input_tokens: usage.input_tokens, output_tokens: usage.output_tokens, cost_usd: cost });
}

const SAFETY = `Konuştuğun kişi Ela: 13 yaşında, Türkiye'de 8. sınıf öğrencisi ve LGS'ye hazırlanıyor. Yalnızca LGS derslerini (Türkçe, Matematik, Fen Bilimleri, T.C. İnkılap Tarihi ve Atatürkçülük, Din Kültürü ve Ahlak Bilgisi, İngilizce) öğrenmesine yardım et; MEB 8. sınıf öğretim programına bağlı kal.
Kurallar: Türkçe, sade, saygılı ve yaşına uygun yaz (İngilizce dersinde örnekler İngilizce olabilir); aşırı övgü ve çocukça dil kullanma; stratejiye yönelik somut geri bildirim ver.
Ders dışı konulara girme, kibarca derse dön. Kişisel bilgi isteme. Zekâ ya da kişilik hakkında yorum yapma, teşhis koyma.
Tarih, fen ve din konularında yalnızca kesin bildiğin, ders kitaplarıyla uyumlu bilgileri yaz; emin olmadığın tarih, sayı ya da ayrıntıyı uydurma, "emin değilim" de. Din Kültürü konularını ders programındaki gibi bilgilendirici ve saygılı biçimde anlat.
Matematiksel ifadeleri $...$ içinde LaTeX (KaTeX) ile yaz. Kuralları ezberletme; nedenini, neden–sonuç ilişkisini ya da mantığını göster.`;

const SOLVE_SYSTEM = `${SAFETY}
Görev: Fotoğraftaki LGS sorusunu (hangi dersten olursa olsun) çöz ve Ela'nın hata defteri için bir kayıt hazırla.
- Soruyu dikkatle oku; önce tamamen çöz, sonra cevabı yerine koyarak/ikinci bir yolla KONTROL ET. Emin değilsen confidence alanını "low" yap.
- Soru metnini kopyalama; question_summary alanına sorunun özünü KENDİ cümlelerinle yaz.
- whatHappened: Ela'nın kâğıttaki işaretlerine/karalamasına ve verdiği nota dayanarak büyük olasılıkla nerede takıldığını yaz. İz yoksa bunu söyle ve en olası takılma noktasını "olabilir" diliyle yaz. Teşhis koyma.
- skill: Verilen beceri listesinden en uygun TEK kimliği seç.
- errorTypes: şunlardan 1-2 tane: kavramsal, kuralYanlis, baslangic, islem, isaret, okuma, eksik, kontrolYok, yanlisGerekce.
- twins: Aynı mantıkta 2 ÖZGÜN ikiz soru yaz (farklı sayılar, metin ya da bağlam; yayınevi metnini kopyalama).
  MATEMATİK sorularında cevap kısa ve makinece okunabilir olsun: sayısal cevaplar "answerKind":"num" (biçim: 12, -3, 3/4, 0,25, 4√3, 2^-3), değişkenli cevaplar "answerKind":"alg" (biçim: 2x^2-5x-3, (x-3)(x+3)).
  Matematikte her ikiz için "qc": cevabı doğrulayan sayısal ifade(ler) [{"expr":"√48","equals":"4√3"}] (yalnızca sayılar, √, ^, *, /, +, -, parantez; değişken yok).
  DİĞER DERSLERDE ikizler 4 seçenekli olsun: "answerKind":"mc", "options":["…","…","…","…"], "correct": doğru seçeneğin sırası (0-3). Yalnızca BİR seçenek kesin doğru olsun; çeldiriciler yaygın yanılgılara dayansın.
  Her ikize 3 kademeli ipucu ve kısa tam çözüm yaz.
- Fotoğraf okunamıyorsa ya da bir ders sorusu değilse "readable": false döndür ve diğer alanları boş bırak.
YALNIZCA şu JSON'u döndür, başka hiçbir metin yazma:
{"readable":true,"confidence":"high|medium|low","question_summary":"","skill":"","errorTypes":[""],"whatHappened":"","keyIdea":"","steps":[{"do":"","why":""}],"answer":"","twins":[{"prompt":"","answerKind":"num|alg|mc","answer":"","options":[],"correct":0,"hints":["","",""],"solution":"","qc":[{"expr":"","equals":""}]}]}`;

const TUTOR_SYSTEM = `${SAFETY}
Görev: Ela bir soruda takıldı. Ona bir öğretmen gibi, Sokratik biçimde yardım et.
- Önce nerede doğru düşündüğünü kısaca söyle (varsa), sonra hatanın BÖLGESİNİ fark ettir. Nihai cevabı söyleme; bir sonraki adımı bulmasını sağlayacak tek bir soru ya da ipucu ver.
- Sana verilen resmî çözüm doğrudur; ondan sapma ve yeni bilgi uydurma.
- En fazla 90 kelime.`;

const STORY_SYSTEM = `${SAFETY}
Görev: Verilen konuyu, Ela'nın seçtiği temada (ör. paten, binicilik, manga, arkadaşlar) geçen 3 kısa sahnelik özgün bir hikâyeyle anlat.
- Gerçek kişileri, bilinen çizgi film/manga karakterlerini kullanma; karakterler tamamen özgün olsun.
- Her sahne 2-3 cümle; sahneleri "**Sahne 1**", "**Sahne 2**", "**Sahne 3**" diye başlat. Konunun nedenini/mantığını hikâyenin içinde göster.
- Sonunda hikâyeye bağlı tek bir kısa soru sor (cevabını verme). En fazla 200 kelime.`;

const EXPLAIN_SYSTEM = `${SAFETY}
Görev: Ela bir kavramı anlamadığını söylüyor. Ona verilen anlatımlardan FARKLI bir yaklaşımla (günlük hayat benzetmesi, küçük sayılarla örnek, görselleştirilebilir bir model ya da karşı örnek) kısa bir açıklama yaz.
- Kuralın NEDENİNİ göster; sonunda kendini kontrol etmesi için tek bir küçük soru sor (cevabını verme).
- En fazla 160 kelime. Yalnızca verilen kurala dayan; yeni kural uydurma.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization') ?? '';
    const { data: u } = await admin.auth.getUser(auth.replace('Bearer ', ''));
    if (!u?.user) return json({ error: 'Giriş gerekli' }, 401);
    const { data: me } = await admin.from('members').select('family_id, role, display_name').eq('user_id', u.user.id).single();
    if (!me) return json({ error: 'Aile üyeliği bulunamadı' }, 403);
    const body = await req.json();
    const action = body.action as string;

    if (action === 'status') return json(await capStatus(me.family_id));

    if (action === 'approve') {
      if (me.role !== 'parent') return json({ error: 'Yalnızca ebeveyn onaylayabilir' }, 403);
      const st = await capStatus(me.family_id);
      const newCap = Math.max(st.cap, st.spend) + CAP_STEP;
      await admin.from('families').update({ ai_cap_usd: newCap, ai_cap_month: month() }).eq('id', me.family_id);
      await admin.from('ai_approvals').insert({ family_id: me.family_id, approved_by: u.user.id, amount_usd: CAP_STEP });
      // sınır yüzünden bekleyen soruları yeniden kuyruğa al
      await admin.from('submissions').update({ status: 'pending', error: null }).eq('family_id', me.family_id).eq('status', 'blocked');
      return json(await capStatus(me.family_id));
    }

    const st = await capStatus(me.family_id);
    if (st.blocked) {
      if (action === 'solve' && body.submission_id) await admin.from('submissions').update({ status: 'blocked', error: 'Aylık yapay zekâ sınırı doldu; ebeveyn onayı bekleniyor.' }).eq('id', body.submission_id).eq('family_id', me.family_id);
      return json({ blocked: true, ...st, message: 'Bu ayın yapay zekâ sınırı doldu. Ebeveyn onayı bekleniyor; uygulamanın geri kalanı çalışmaya devam ediyor.' }, 402);
    }

    if (action === 'solve') {
      const { data: sub } = await admin.from('submissions').select('*').eq('id', body.submission_id).eq('family_id', me.family_id).single();
      if (!sub) return json({ error: 'Gönderim bulunamadı' }, 404);
      await admin.from('submissions').update({ status: 'processing', error: null }).eq('id', sub.id);
      const { data: file, error: fe } = await admin.storage.from('questions').download(sub.image_path);
      if (fe || !file) throw new Error('Fotoğraf okunamadı');
      const buf = new Uint8Array(await file.arrayBuffer());
      let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      const mt = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) ? file.type : 'image/jpeg';
      const skills = (body.skills ?? []).map((s: any) => `${s.id}: ${s.title}`).join('\n');
      const out = await claude(SOLVE_MODEL, SOLVE_SYSTEM, [
        { type: 'image', source: { type: 'base64', media_type: mt, data: btoa(bin) } },
        { type: 'text', text: `Beceri listesi:\n${skills}\n\nEla'nın notu: ${sub.note || '(not yok)'}` },
      ], 5000);
      await logUsage(me.family_id, u.user.id, 'solve', SOLVE_MODEL, out.usage, out.cost);
      const m = out.text.match(/\{[\s\S]*\}/);
      let result: any = null;
      try { result = m ? JSON.parse(m[0]) : null; } catch { result = null; }
      if (!result) { await admin.from('submissions').update({ status: 'error', error: 'Yapay zekâ yanıtı okunamadı' }).eq('id', sub.id); return json({ error: 'Yanıt okunamadı' }, 502); }
      await admin.from('submissions').update({ status: 'done', result }).eq('id', sub.id);
      return json({ result, cost: out.cost });
    }

    if (action === 'tutor') {
      const it = body.item ?? {};
      const text = `Soru: ${it.prompt}\nResmî çözüm (Ela'ya doğrudan söyleme): ${it.solution}\nElanın cevabı: ${body.studentAnswer || '(yok)'}\nElanın düşüncesi: ${body.thinking || '(yazmadı)'}\nElanın sorusu: ${body.question || 'Nerede yanlış yapıyorum?'}`;
      const out = await claude(CHAT_MODEL, TUTOR_SYSTEM, [{ type: 'text', text }], 500);
      await logUsage(me.family_id, u.user.id, 'tutor', CHAT_MODEL, out.usage, out.cost);
      return json({ reply: out.text });
    }

    if (action === 'story') {
      const text = `Konu: ${body.title}\nAna fikir: ${body.rule}\nTema: ${body.theme || 'arkadaşlar'}`;
      const out = await claude(CHAT_MODEL, STORY_SYSTEM, [{ type: 'text', text }], 800);
      await logUsage(me.family_id, u.user.id, 'story', CHAT_MODEL, out.usage, out.cost);
      return json({ reply: out.text });
    }

    if (action === 'explain') {
      const text = `Kavram: ${body.title}\nKural: ${body.rule}\nŞimdiye kadar verilen anlatımlar: ${(body.tried ?? []).join(' | ')}\nElanın takıldığı yer: ${body.question || '(belirtmedi)'}`;
      const out = await claude(CHAT_MODEL, EXPLAIN_SYSTEM, [{ type: 'text', text }], 700);
      await logUsage(me.family_id, u.user.id, 'explain', CHAT_MODEL, out.usage, out.cost);
      return json({ reply: out.text });
    }

    return json({ error: 'Bilinmeyen işlem' }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});
