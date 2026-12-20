# 3. Matematiksel kalite kontrol raporu (v0.2 — 20 Aralık 2026)

**v0.2:** 11 yeni ünite eklendi: 217 yeni soru, 12 yeni mikro ders, 15 yeni neden kartı, 42 yeni beceri. Tüm yeni sorular aynı otomatik testlerden geçti (39 test). Cebirsel cevaplar ayrı bir motorla (4 farklı noktada sayısal değerlendirme + biçim denetimi) kontrol ediliyor. 15 dersin tamamı tarayıcıda baştan sona çalıştırıldı; konsol hatası yok.


## Kapsam

| İçerik | Adet |
|---|---|
| Soru (tüm türler) | 114 — 53 yazma, 24 çoktan seçmeli, 18 ilk adım, 12 hata dedektifi, 5 "arasında", 2 sıralama (v0.1.1: Ela "kolay" dediği için MEB örnek kitapçığı düzeyinde 13 zor soru eklendi) |
| Bağımsız sayısal doğrulama ifadesi (`qc`) | 62 |
| İpucu metni | 364 (soru başına çoğunlukla 4 ipucu + tam çözüm = 5 seviye) |
| Neden kartı | 6 (her biri 8 soruyu cevaplar) |
| Mini ders (hata türü başına) | 9 |

## Otomatik kontroller (`npm test` — 33 test, hepsi geçiyor)

**Matematik motoru (`radical.test.ts`, 8 test)**
- Karesiz ayrıştırma (48 = 4²·3, 72 = 6²·2 …).
- Eşdeğerlik: `2√12 ≡ 4√3 ≡ √48`, `√3·√12 ≡ 6`, `√72/√2 ≡ 6`, `√0,49 ≡ 0,7`, `6/√2 ≡ 3√2`, `(2√3)² ≡ 12`, `3/2 ≡ 1,5`; Türkçe yazımlar (`4kök3`, virgüllü ondalık, `−` işareti).
- Karşı örnekler eşdeğer **değil**: `√9+√16 ≢ √25`, `√2+√3 ≢ √5`, `2√3 ≢ √6`.
- Sadelik denetimi: `4√3` sade; `2√12`, `√48`, `√16`, `3√2+√2`, `6/4` sade değil.
- Önizleme, öğrencinin yazdığını **sadeleştirmeden** gösterir (cevabı ele vermesin diye).

**İçerik (`content.test.ts`, 15 test)**
- Soru kimlikleri benzersiz; her soruda metin, en az bir ipucu ve tam çözüm var; her soru haritadaki bir beceriye bağlı.
- Beceri haritası döngüsüz, tüm ön koşullar tanımlı; ders–neden kartı bağlantıları geçerli.
- Her dersin bağımsız bölümünde zorluk dağılımı 1-1-2-2-3-3; en az 4 **farklı türde** alternatif anlatım.
- Her neden kartı 8 soruyu da dolu cevaplıyor.
- 47 `qc` ifadesi motorla bağımsız hesaplanıp doğrulanıyor.
- "En sade biçim" isteyen her sorunun cevap anahtarı gerçekten en sade.
- Tuzak cevaplar doğru cevaba eşdeğer değil; eşdeğerse (sade olmayan biçim) "eksik çözüm" türünde etiketli.
- Çoktan seçmelilerde en az bir doğru seçenek; sayısal seçeneklerde **yalnızca** doğru seçenek `qc` değerine eşit.
- "Arasında" sorularındaki sayılar tam kare değil; sıralama soruları gerçekten küçükten büyüğe.
- Hata dedektifinde hatalı satır numarası geçerli; tüm metinlerde `$` ve `{}` dengeli (KaTeX hatası olmasın).

**Uyarlanabilir motor (`adaptive.test.ts`, 9 test)**
- Yalnızca doğru oranı "Sağlam" için yetmiyor (transfer + gerekçe gerekiyor); ipucuyla çözülenler bağımsız sayılmıyor.
- Tekrar planı 1 → 3 → 7 → 14 gün; rahat hatırlamada basamak atlıyor, zorlanmada kısalıyor.
- Bağımsız bölümde zorluk doğruya göre artıyor, yanlışa göre azalıyor, yeterli kanıtta duruyor.
- "Henüz öğrenmedim" başarısızlık değil "başlanmadı" sayılıyor; doğru cevap + yanlış gerekçe "güçlü" sayılmıyor.

## Tarayıcı testleri (Chrome, 400 px telefon ve 1100 px masaüstü)
- Keşif turu baştan sona (doğru cevaplar, "henüz öğrenmedim", gerekçe alt sorusu, bölüm atlama).
- L1 dersi A'dan K'ya tamamlandı; değerlendirme kaydedildi, tekrar planlandı.
- Konu haritası, ilk adım, hata dedektifi, LGS, hikâyeler, tekrar, farklı anlat, gelişim, ebeveyn ekranları açıldı; karanlık mod.
- Konsolda JavaScript hatası yok.
- Örnek geri bildirimler: `2kök8` → "Değer doğru! Ama soru en sade biçimi istiyor…"; `16√2` → "16 dışarıya kökü alınarak çıkar."; `6` (3√2=√x) → "3 içeri karesiyle girer."

## Elle gözden geçirme (içerik denetimi)
Her sorunun sayısal cevabı, ipuçlarındaki ara sonuçlar ve neden kartlarındaki doğrulamalar tek tek yeniden hesaplandı. Düzeltilen bulgular:

| Bulgu | Düzeltme |
|---|---|
| Neden kartı (komşu tam kareler): "ne zaman kullanılamaz" örneği yanıltıcıydı | Doğal sayılar için "daha yakın tam kare" kuralının doğru çalıştığı; ondalığın yalnızca tahmin olduğu ve karesi alınarak doğrulanması gerektiği yazıldı |
| Neden kartı (bölme): görsel açıklama belirsizdi | Alan oranı 36 → kenar oranı 6 biçiminde yeniden yazıldı |
| Kural kutularında `\quad` matematik dışında kalmıştı | Tüm kural metni tek matematik ifadesine alındı |
| Tanılama gerekçe seçeneklerinden biri anlamsızdı | Yeniden yazıldı |
| Birleşik manej sorusunun (W7) yerleşimi belirsizdi | "Alt kenarlar aynı doğru üzerinde, küçük manejin sağ kenarı büyüğün sol kenarına yapışık" diye netleştirildi |
| √50 sorusunda `7,1` yerine `7,07` yazan öğrenci gerekçesiz yanlış sayılıyordu | Ayrı geri bildirim: "Çok iyi yaklaşım; soru onda birlere yuvarlamanı istiyor" |

## Müfredat uygunluğu
- Tüm zorunlu hedefler M.8.1.3.1–8 kazanımlarıyla sınırlı. Kesirli üs, paydası çok terimli ifadeler, $\sqrt{a\sqrt b}$ gibi iç içe kökler kapsam dışı (motor da bunları "müfredat dışı" diye reddeder).
- Ondalık karekökler, kesir hâlinde payı ve paydası tam kare olanlarla sınırlı (0,36; 0,81; 0,04; 0,09; 0,49; 2,25).

## Bilinen sınırlar
- Serbest metin açıklamalar (ör. "Nasıl düşündün?") otomatik puanlanmaz; ya öğrencinin seçtiği hata türü kullanılır ya da hata türü "belirsiz" bırakılır. Bu, "nihai cevaptan hatanın nedenini kesin çıkarma" yasağına uygundur.
- Sıralama sorusu şimdilik tek; K4–K10 soru havuzları küçük (bkz. yol haritası).
- Bu kontrol, içeriği yazan modelin kendisi ve otomatik testler tarafından yapıldı. Bir matematik öğretmeninin dışarıdan gözden geçirmesi, bir sonraki sürümden önce önerilir.
