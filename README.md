# mobi WAX web sitesi

Derleme gerektirmeyen statik site. Klasörü olduğu gibi herhangi bir sunucuya (Firebase Hosting, Netlify, GitHub Pages) koymak yeterli.

Yerelde açmak için: `python -m http.server 5178` ve ardından http://localhost:5178
(index.html'e çift tıklamak yetmez; araç sahnesi dosyadan açılınca yüklenmez.)

| Ne değişecek | Nerede |
|---|---|
| Metinler ve diller | `js/metinler.js` |
| Yıkama fiyatları | `index.html`, `name="mod"` satırları (değer ve yazı birlikte) |
| Renkler ve düzen | `css/site.css` |
| Kirli araç sahnesi | `js/yikama.js` |
| Çerez onayı, istatistik kodunun yeri | `js/cerez.js` (en üstteki açıklama) |
| Kullanım şartları ve çerez metni | `yasal.html` (şartlar uygulamadaki sözleşmenin aynısı) |

`?lang=az`, `tr`, `en` ya da `ru` ile dil bağlantıdan seçilebilir.
Uygulama yayınlanınca `index.html` içindeki `#son` bölümüne mağaza bağlantılarını ekleyin.
