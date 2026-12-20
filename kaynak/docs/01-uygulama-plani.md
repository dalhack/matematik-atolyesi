# 1. Uygulama planı ve öğrenci analizi

## Kısa plan (uygulandı)

1. Güncel programı doğrula → 8. sınıf 2026-2027'de hâlâ 2018 programını (M.8.1.3) uygular; LGS 13 Haziran 2027.
2. Matematik motoru (ayrıştırma, eşdeğerlik, sadelik) + otomatik testler.
3. İçerik modeli (JSON) ve içerik: 12 düğümlü beceri haritası, 6 neden kartı, 3 tam mikro ders, 14 soruluk uyarlanabilir keşif turu, 10 ilk adım + 8 hata dedektifi sorusu, 6 LGS tarzı soru, 4 hikâye, 9 mini ders.
4. Uyarlanabilir motor (beceri göstergeleri, tam öğrenme ölçütü, rota, 1-3-7-14 tekrar).
5. Arayüz: öğrenci paneli (11 bölüm), ders oynatıcı (A–K), 5 SVG araç, ebeveyn ekranı, ayarlar.
6. Test: 32 birim/içerik testi + tarayıcıda uçtan uca akış (keşif turu, tam bir ders, tüm ekranlar, karanlık mod).

## Öğrenci profili → tasarım kararları

| Ela'nın ifadesi (başlangıç hipotezi) | Uygulamadaki karşılığı | Nasıl doğrulanacak? |
|---|---|---|
| Kuralların nedeni açıklanmayınca rahatsız oluyor | Her kural için 8 soruluk **Neden kartı**; ders adımı D bunu zorunlu kılar; "Kural böyle" hiçbir yerde yok | Gerekçe göstergesi; tanılamadaki "doğru cevap–yanlış gerekçe" ayrımı |
| Soruya nasıl başlayacağını bulamıyor | **İlk adımı bul** atölyesi + her derste G adımı; plan tablosu (verilen/istenen/gereksiz/köprü kavram); destek, bağımsız başarı arttıkça azalır | "İlk adımı bağımsız belirleme" oranı, zaman içindeki değişimi |
| Doğru başlangıçla genelde çözebiliyor | Başlangıç ve işlem ayrı ölçülür | İlk adım göstergesi yüksek, işlem göstergesi düşükse hipotez doğrulanır |
| Yöntemi bildiğini düşünüp yanlış sonuca ulaşıyor | Hata türü sınıflandırması, kontrol düğmesi ("karesini al"), güven seviyesi sorusu | "Eminim" dediği yanıtların doğruluk oranı; tekrarlayan hata türleri |
| Öğretmen hızlı anlatıyor | Her şey kendi hızında; mola, geri dönme, "Bana farklı anlat" | Ders içi alternatif anlatım kullanımı |
| Kendine 5/10 veriyor | Bu puan yeterlilik kabul edilmedi; ayrı tutulup nesnel performansla karşılaştırılıyor | Gelişimim → "Senin hissin ve yaptıkların" |

Teşhis yapılmaz; hiçbir ekran öğrenme bozukluğu veya psikolojik durum hakkında yorum üretmez.

## Bilinçli tasarım tercihleri

- **Rehberli keşif, rehbersiz değil:** keşif aracından hemen sonra açık kural ve çözülmüş örnek gelir (bilişsel yük).
- **Destek azaltma:** E (çözülmüş) → F (birlikte, boşluklu) → G (yalnızca ilk adım) → H (bağımsız).
- **Gereksiz tekrar yok:** bağımsız bölümde, zorluk ≥2 bir soru dahil iki ardışık ipucusuz doğru gelince bölüm biter.
- **Tam öğrenme yalnızca doğru oranı değildir:** "Sağlam" için ipucusuz çözüm + transfer + (gerekçe ya da hata bulma) gerekir.
- **İpucu ceza değildir;** ama analizde bağımsız çözümden ayrı tutulur.
- **Övgü strateji odaklıdır** ("Doğru başlangıcı seçtin"); zekâ/kişilik övgüsü, konfeti, seri, geri sayım, sıralama yok.
- **İlgi alanları doğal ve isteğe bağlı:** tema seçimi (sade/buz pateni/binicilik/manga/arkadaşlar) yalnızca giriş sorusunu ve hikâyeleri değiştirir; matematiği değil. Kozmetik bağlamı yalnızca ölçü (palet kenarı) için kullanılır, görünüşle ilgili hiçbir değerlendirme yoktur.
