# 5. Sonraki sürüm yol haritası ve revizyon planı

## Aşama 12 — Ela'nın kullanımından geri bildirim toplama (ilk 2 hafta)

Pilotun amacı, profildeki hipotezleri gözlemle sınamak. İki hafta sonra ebeveyn ekranı ve Ela ile 10 dakikalık bir sohbet üzerinden şu sorulara bakılacak:

| Soru | Veri | Karar |
|---|---|---|
| Asıl zorluk başlamakta mı, işlemde mi? | İlk adım göstergesi vs işlem göstergesi | İlk adım düşükse atölye soruları artırılır; işlem düşükse "kontrol düğmesi" alıştırmaları |
| "Eminim" dediği cevaplar ne kadar doğru? | Güven kalibrasyonu | Düşükse her derse kısa "kontrol et" adımı eklenir |
| Hangi anlatım türü işe yarıyor? | Ders içi alternatif anlatım kullanımı + sonrasındaki doğru oranı | O türdeki içerik çoğaltılır |
| Dersler çok mu uzun? | Mola noktalarında çıkış, yarım kalan dersler | Adımlar bölünür ya da birleştirilir |
| Hangi tema seçildi? Hikâyeler okunuyor mu? | Ayar + hikâye soruları | Tema içeriği genişletilir ya da sadeleştirilir |
| Ela ne diyor? | "Aklıma takılanlar" (paylaştıkları) + sohbet | Başarı kriterindeki 6 cümleden hangilerini söyleyebiliyor? |

Ela'nın kendi önerileri (adı, renkleri, tema, eksik bulduğu açıklamalar) bir sonraki sürümün ilk maddeleri olur.

## v0.2 (kareköklü ifadeler tamamlama)
1. K4–K8 için tam mikro dersler (çarpma-bölme, toplama-çıkarma, doğal sayı yapan çarpanlar, ondalıklar, gerçek sayılar) — neden kartları hazır.
2. K9–K10 için çok adımlı problem atölyesi; MEBİ örnek kitapçıklarındaki kareköklü soruların beceri dağılımıyla karşılaştırma.
3. Soru havuzunu beceri başına ≥20'ye çıkarma; tekrar zamanı için parametrik soru üreteci (motor zaten doğrulama yapabiliyor).
4. Sıralama ve "plan sırala" soru türleri; sürükle-bırak.
5. Bir matematik öğretmeninden dış içerik denetimi.

## v0.3 (altyapı)
1. Barındırma (ör. GitHub Pages) + service worker ile tam PWA ("Ana Ekrana Ekle", güncelleme bildirimi).
2. İsteğe bağlı şifreli yedek (cihazlar arası taşıma şu an dışa/içe aktarma ile).
3. Erişilebilirlik denetimi (ekran okuyucu ile tüm akış), yazı tipi seçenekleri (disleksi dostu font seçeneği — teşhis amacı olmadan, tercih olarak).
4. Ebeveyn ekranı için isteğe bağlı PIN (gizlilik için değil, "kendi alanı" hissi için; Ela'nın kararı).

## v1.0 (diğer üniteler)
Çarpanlar-katlar, üslü ifadeler, cebirsel ifadeler ve özdeşlikler… Aynı içerik modeli ve motor yaklaşımı; her ünite için önce bağımlılık haritası ve neden kartları.

## İsteğe bağlı AI öğretmen (ancak ebeveyn onayıyla)
- **Mimari:** İstemci → küçük bir sunucu ara katmanı (API anahtarı yalnızca burada) → model. Uygulama AI olmadan tam çalışmaya devam eder.
- **Veri en aza indirme:** yalnızca soru kimliği, öğrencinin o soruya yazdığı cevap ve (izin verdiyse) "Nasıl düşündün?" metni gönderilir; ad, notlar, geçmiş gönderilmez.
- **Doğrulama:** AI'ın önerdiği her sayısal sonuç/ara adım `math/radical.ts` ile bağımsız kontrol edilir; doğrulanamayan açıklama gösterilmez, yerine önceden doğrulanmış içerik kullanılır.
- **Kapsam:** yalnızca "Bana farklı anlat" ve "Nasıl düşündün?" yorumları; puanlama ve rota deterministik kalır.
- **Çocuk güvenliği:** açık sohbet yok; yaşa uygunluk filtresi; tüm AI etkileşimleri ebeveyn ekranında özet olarak görünür; ebeveyn tek tıkla kapatabilir.
