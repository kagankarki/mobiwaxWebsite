# Waxmobi web sitesi

Derleme gerektirmeyen statik site. Klasörü olduğu gibi herhangi bir sunucuya (Firebase Hosting, Netlify, GitHub Pages) koymak yeterli.

Yerelde açmak için: `python -m http.server 5178` ve ardından http://localhost:5178
(index.html'e çift tıklamak yetmez; araç sahnesi dosyadan açılınca yüklenmez.)

| Ne değişecek | Nerede |
|---|---|
| Metinler ve diller | `js/metinler.js` |
| Sorular | `js/sorular.js` |
| Yıkama ve ekstra fiyatları | Admin uygulaması, "Hizmet Fiyat Listesi" (Azerbaycan). Sunucu cevap vermezse `js/veri.js` ve `index.html` içindeki araç tipi fiyatları görünür |
| Açık pozisyonlar ve başvurular | Admin uygulaması, "İnsan Kaynakları" |
| Sipariş gösterimi | `js/uygulama.js` |
| Buharlı fotoğraf | `js/buhar.js`, `img/yikama.webp`, `img/buhar*.webp` |
| WhatsApp | `index.html`, `#sirket` bölümü |
| Renkler ve düzen | `css/site.css` |
| Kirli araç sahnesi | `js/yikama.js` |
| Çerez onayı, istatistik kodunun yeri | `js/cerez.js` (en üstteki açıklama) |
| Kullanım şartları ve çerez metni | `yasal.html` (şartlar uygulamadaki sözleşmenin aynısı) |

`?lang=az`, `tr`, `en`, `ru` ya da `ar` ile dil bağlantıdan seçilebilir.
Uygulama yayınlanınca `index.html` içindeki `#son` bölümünde mağaza düğmelerini bağlantıya çevirin (açıklaması orada).

Fiyatlar ve İnsan Kaynakları, Cloud Functions içindeki `siteVerisi` ve `isBasvurusu` fonksiyonlarına bağlıdır (`mobiWax_functions/functions/ik.js`).
