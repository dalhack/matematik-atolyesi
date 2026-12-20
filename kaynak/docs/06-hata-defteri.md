# 6. Hata defteri — nasıl çalışır?

Amaç: Ela'nın sınav ve denemelerde çözemediği soruları, ona özel çözüm + pratik + anlatıma dönüştürmek; uygulama zamanla Ela'ya özel hâle gelsin.

## Akış
1. Ela çözemediği (ya da yanlış yaptığı) sorunun fotoğrafını çeker; Korhan Bey fotoğrafı Claude ile paylaşır (birkaç soru birlikte olabilir). Mümkünse Ela'nın işaretlediği cevap ve kısa bir not ("başlayamadım", "işlemde karıştı") eklenir.
2. Claude her soru için `src/content/notebook.json` içine bir **kayıt** ekler:
   - `summary`: sorunun özü **özgün ifadeyle** (yayınevi metni kopyalanmaz; fotoğraf uygulamaya konmaz),
   - `whatHappened`: Ela'nın büyük olasılıkla nerede takıldığı (gözlem; teşhis değil — kâğıttaki iz ya da Ela'nın notuna dayanır),
   - `keyIdea`: akılda kalacak tek fikir, `steps`: adım adım çözüm ve her adımın nedeni, `answer`,
   - `skill` (beceri haritasındaki düğüm), `errorTypes` (9 hata türünden), varsa `whyCard`,
   - `twins`: aynı mantıkta 1–3 **özgün ikiz soru** (cevap anahtarları testlerle doğrulanır).
3. Aynı beceride/hata türünde örüntü oluştuğunda (genellikle 2–3 kayıt) bir **özel anlatım kartı** (`personal`) yazılır: gözlenen örüntü, Ela'ya özel anlatım, kısa kontrol listesi, pratik sorular.
4. `npm test` → `npm run build` → aynı artifact'e yeniden yayın. Paylaşılan sürüm Share menüsünden yeni sürüme ilerletilir.

## Uygulamada ne olur?
- **Hata defterim** ekranında kayıtlar, "önce kendin dene → çözüm → tek fikir → neden kartı → ikiz sorular" sırasıyla görünür.
- Yeni kayıtların becerileri Ela'nın cihazında **hemen tekrar planına** girer; ikiz sorular tekrar seçiminde önceliklidir; sonra 1-3-7-14 gün düzeniyle döner.
- **Odaklanılacak konular**: hata defteri kayıtları (ağırlık 3) + son 30 gündeki ilk denemede yanlışlar (ağırlık 1). Bir becerinin son 3 denemesi ipucusuz doğruysa skoru yarıya iner; gelişme görünür olur.
- Ebeveyn ekranı ve haftalık rapor hata defteri sayısını ve odak konularını gösterir.

## Sınırlar
- Uygulama yapay zekâ kullanmaz; fotoğrafları kendisi okumaz. İçerik Claude tarafından eklenip doğrulanır ve yeniden yayınlanır.
- Ela'nın kişisel notları ve fotoğrafları uygulamaya konmaz.
