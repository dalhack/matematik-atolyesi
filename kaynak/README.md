# Ela'nın Matematik Atölyesi (v0.2) — 8. sınıf LGS matematiği

Ela için kişiselleştirilmiş, kavram odaklı bir matematik öğrenme uygulaması. **8. sınıf programının 12 konusunun tamamı** (M.8.1–M.8.5): her konuda en az bir A–K mikro ders, "Neden?" kartları, alıştırmalar ve LGS düzeyinde sorular. Ayrıca **Hata defteri**: sınavda çözülemeyen sorulardan kişisel çözüm, ikiz soru ve özel anlatım (bkz. `docs/06-hata-defteri.md`).
Ezber yerine "neden?" sorusunu merkeze alır; ilk adımı bulma, hata dedektifliği, aşamalı ipucu, uyarlanabilir zorluk ve aralıklı tekrar içerir.
İnternet bağlantısı, hesap, ücretli AI servisi, reklam veya izleme **gerektirmez**.

## Hızlı başlangıç

**Hiç kurulum gerekmeden:** `dist/index.html` tek bir dosyadır (tüm kod, stil ve matematik yazı tipleri içine gömülü). Safari, Chrome veya Edge ile açmanız yeterli. İlerleme, o tarayıcının yerel depolamasında tutulur.

**Geliştirici kurulumu** (Node.js 20+):

```bash
npm install
npm run dev        # http://localhost:5173 — geliştirme sunucusu
npm test           # 39 otomatik test: matematik motoru, içerik kalite kontrolü, uyarlanabilir motor
npm run build      # tip kontrolü + tek dosyalık dist/index.html
```

iPad'de kullanmak için: `npm run dev -- --host` ile aynı Wi-Fi'deki cihazdan açılabilir ya da `dist/index.html` herhangi bir statik barındırmaya (ör. GitHub Pages, Netlify) yüklenip Safari'de "Ana Ekrana Ekle" ile uygulama gibi kullanılabilir.

## Teknoloji seçimi ve gerekçe

| Seçim | Gerekçe |
|---|---|
| React 18 + TypeScript + Vite | Önerilen yığın; tip güvenliği içerik modelindeki hataları derlemede yakalıyor. |
| KaTeX | Hızlı, sunucu gerektirmeyen matematik gösterimi. Yalnızca woff2 yazı tipleri gömülür (dosya ~0,97 MB, gzip ~450 KB). |
| SVG araçlar | Kare alanı, sayı doğrusu, eş çiftler, karşı örnek, katsayıyı köke alma — ölçeklenir, erişilebilir, karanlık moda uyumlu. |
| vite-plugin-singlefile | Tüm uygulama tek HTML dosyası: çevrimdışı açılır, kolay paylaşılır, kurulum gerektirmez. |
| localStorage | Hesap yok, veri cihazdan çıkmaz. Ayarlar → Dışa/İçe aktar ile yedek. |
| Vitest | İçerikteki her cevap anahtarı motorla bağımsız olarak yeniden hesaplanır. |

Tam PWA (service worker) bilinçli olarak ertelendi: tek dosya zaten çevrimdışı çalışıyor; service worker, barındırma adresi netleşince eklenmeli (bkz. yol haritası).

## Klasör yapısı

```
src/
  math/radical.ts          Kareköklü ifade motoru: ayrıştırma, normal form (Σ q·√m), eşdeğerlik, sadelik denetimi
  content/*.json           Kareköklü ifadeler içeriği ve ortak içerik: beceriler, neden kartları, dersler, tanılama,
                           ilk adım atölyesi, hata dedektifi, LGS soruları, hikâyeler, mini dersler
  content/units/*.json     Diğer 11 ünitenin paketleri (beceri, neden kartı, ders, alıştırma) — koda dokunmadan eklenir
  content/notebook.json    Hata defteri kayıtları ve Ela'ya özel anlatım kartları
  content/types.ts         İçerik modeli (JSON şeması)
  math/algebra.ts          Cebirsel ifade eşdeğerliği ve biçim denetimi (çarpanlara ayrılmış / açılmış)
  content/content.test.ts  Matematiksel kalite kontrol testleri
  engine/adaptive.ts       Uyarlanabilir motor: beceri göstergeleri, tam öğrenme, rota, aralıklı tekrar, hata örüntüleri
  engine/store.ts          Yerel veri modeli
  components/              Soru oynatıcı (tüm soru türleri + 5 seviyeli ipucu), matematik girişi, SVG araçlar
  screens/                 Öğrenci ekranları + ebeveyn ekranı + ayarlar
docs/                      Plan, öğrenme haritası, kalite kontrol raporu, kaynaklar, yol haritası
```

## İçerik ekleme

Yeni soru eklemek için ilgili JSON dosyasına bir nesne eklemek yeterlidir (şema: `src/content/types.ts`). Örnek:

```json
{ "id": "L3-i7", "type": "input", "skill": "K3", "dims": ["islem"], "difficulty": 2, "requireSimplest": true,
  "prompt": "$\\sqrt{200}$ ifadesini en sade biçimde yaz.", "answer": "10√2",
  "traps": [{ "answer": "100√2", "errorType": "kavramsal", "feedback": "100 dışarıya kökü alınarak çıkar." }],
  "hints": ["…", "…", "…", "…"], "solution": "…", "qc": [{ "expr": "√200", "equals": "10√2" }] }
```

Ardından `npm test` çalıştırın: cevap anahtarı, tuzak cevaplar, sadelik koşulu ve `qc` ifadeleri otomatik doğrulanır.

## Gizlilik ve güvenlik

- Veriler yalnızca cihazda (localStorage). Sunucu, analitik, reklam, sosyal paylaşım, açık sohbet yok.
- Öğrencinin notları ve ders sonu yorumları varsayılan olarak **paylaşılmaz**; Ela neyin ebeveyn ekranında görüneceğini kendisi seçer ve bunu "Gelişimim" sayfasında görür.
- Ebeveyn ekranında akran karşılaştırması, sıralama, süre takibi, seri/ceza mekanizması yoktur.

## İleride isteğe bağlı AI öğretmen

Mimari buna hazır ama ilk sürüm AI'a bağımlı değil. Eklenirse: istek bir **sunucu tarafı ara katmandan** geçmeli (API anahtarı istemcide asla tutulmaz), ebeveyn onayıyla açılmalı, öğrencinin adı/notları gönderilmemeli, AI'ın ürettiği her matematiksel cevap `math/radical.ts` motoruyla bağımsız doğrulanmalı ve doğrulanamayan açıklamalar gösterilmemelidir. Ayrıntı: `docs/05-yol-haritasi.md`.


`tools/content-gen/` : ünite JSON'larını üreten Python yardımcıları (başvuru amaçlı; asıl kaynak JSON dosyalarıdır).
