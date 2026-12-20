# 2. Kareköklü ifadeler öğrenme haritası

Kaynak program: MEB Matematik Dersi Öğretim Programı (2018), 8. sınıf, alt öğrenme alanı **M.8.1.3 Kareköklü İfadeler**.
2026-2027 eğitim-öğretim yılında Türkiye Yüzyılı Maarif Modeli 1, 2, 3, 5, 6 ve 7. sınıflarda uygulanır; **8. sınıf hâlâ 2018 programını izler** (bkz. kaynaklar). LGS: 13 Haziran 2027.

## Bağımlılık haritası

```mermaid
graph TD
  S0[Çarpanlar & tam kareler<br/>ön koşul] --> K1
  S1[Kare alma ↔ karekök<br/>ön koşul] --> K1
  K1[M.8.1.3.1 Karekökün anlamı<br/>DERS L1] --> K2[M.8.1.3.2 Hangi iki sayı arasında<br/>DERS L2]
  K1 --> K3[M.8.1.3.3 a√b biçimi<br/>DERS L3]
  S0 --> K3
  K1 --> K7[M.8.1.3.7 Ondalık karekök]
  K3 --> K4[M.8.1.3.4 Çarpma-bölme]
  K3 --> K5[M.8.1.3.5 Toplama-çıkarma]
  K4 --> K6[M.8.1.3.6 Doğal sayı yapan çarpan]
  K2 --> K8[M.8.1.3.8 Gerçek sayılar]
  K7 --> K8
  K4 --> K9[Geometrik uygulamalar]
  K5 --> K9
  K9 --> K10[Çok adımlı / LGS yeni nesil]
  K6 --> K10
  K8 --> K10
```

## İstenen konu listesinin yeniden düzenlenmesi

| İstenen başlık | Haritadaki yeri | Not |
|---|---|---|
| Çarpanlar ve tam kare sayılar | S0 (ön koşul) | 8. sınıfın ilk ünitesinden; ders L1/L3'ün "Hatırla" adımında yoklanır, kilit oluşturmaz |
| Üslü ifadelerle karekök ilişkisi | S1 (ön koşul) | Yalnızca $a^2 \leftrightarrow \sqrt{a}$. **Kesirli üs ($a^{1/2}$) programda yok; zorunlu hedef yapılmadı** |
| Kare alanı ile karekök / karekökün anlamı | K1 (tek düğüm) | Program açıklaması bu ikisini birlikte ele alır ("kare modelleri... alanla kenar arasındaki ilişki") |
| Tam kare olmayanların karekökleri, sayı doğrusu, yaklaşık değer | K2 (tek düğüm) | Programın √31 örneği: 5 ile 6 arasında ve 6'ya daha yakın |
| Kök dışına çıkarma, katsayıyı köke alma | K3 | Program bu ikisini tek kazanımda birleştirir |
| Çarpma ve bölme | K4 | Paydasında birden fazla terim olan ifadeler program dışı |
| Toplama ve çıkarma | K5 | |
| Doğal sayı yapan çarpanlar | K6 | K4'e dayanır |
| Ondalık ifadelerin karekökleri | K7 | Program sırasında 7.; yalnızca K1'e dayandığı için erkene alınabilir. Kesir hâlinde payı/paydası tam kare olanlarla sınırlı |
| Gerçek, rasyonel, irrasyonel sayılar | K8 | π irrasyonel olarak tanıtılır; hesapta 3, 3,14, 22/7 |
| Geometrik uygulamalar, çok adımlı, LGS tarzı | K9, K10 | Bütünleştirici düğümler |

## Pilotta neler hazır?

| Düğüm | Mikro ders (A–K) | Neden kartı | Soru havuzu |
|---|---|---|---|
| K1 | L1 ✔ | √(a²)=a | 22 |
| K2 | L2 ✔ | komşu tam kareler | 20 |
| K3 | L3 ✔ | √(ab)=√a·√b; a√b=√(a²b) | 22 |
| K4 | sonraki sürüm | √a/√b=√(a/b) | 4 |
| K5 | sonraki sürüm | a√c+b√c=(a+b)√c ve √(a+b)≠√a+√b | 9 |
| K6–K10 | sonraki sürüm | — | 2–7 |

Her mikro ders 11 adımdır: A Merak · B Hatırla · C Keşfet (etkileşimli araç) · D Neden? · E Çözülmüş örnek · F Birlikte · G İlk adım · H Kendin (uyarlanabilir) · I Hata dedektifi · J Transfer · K Değerlendirme. D ve H'den sonra mola önerilir (≈3 × 5–10 dk).
