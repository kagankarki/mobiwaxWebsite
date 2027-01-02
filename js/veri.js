/* Admin uygulamasından gelen bilgiler: fiyatlar ve açık pozisyonlar.
   Sunucu: mobiWax_functions/functions/ik.js. Cevap gelmezse site
   buradaki yıkama fiyatlarıyla çalışmaya devam eder. */
{
const SUNUCU = 'https://us-central1-mobiwax-cfaa1.cloudfunctions.net/';
const EN_BUYUK = 4 * 1024 * 1024;
const $ = s => document.querySelector(s);
/* Varsayılanlar müşteri uygulamasındaki yikama_fiyatlari.dart ile aynı. */
const FIYAT = {
  dis: { sedan: 6, suv: 7, cip: 8, hetcbek: 6, pikap: 10, minivan: 12 },
  icdis: { sedan: 8, suv: 10, cip: 12, hetcbek: 8, pikap: 15, minivan: 20 },
  ek: {}, liste: [],
};
/* Admin'de tek dilde girilen ekstra adını sitenin çevirisiyle eşler. */
const ESLE = [['klima', /klima|kondi[st]/i], ['koltuk', /koltuk|oturaca/i], ['etir', /et[ıi]r|ətir|parf|koku/i], ['teker', /teker|təkər|last[ıi]k/i], ['disk', /disk|jant/i], ['cila', /cila/i], ['bagaj', /ba[gğ]aj/i]];
let M, ilanlar = null, hata = false;
const el = (t, m, s) => { const e = document.createElement(t); if (m !== undefined) e.textContent = m; if (s) e.className = s; return e; };
const para = p => (Number.isInteger(p) ? p : p.toFixed(2)) + ' ₼';

const fiyatYaz = () => {
  for (const e of document.querySelectorAll('[data-fiyat]')) e.textContent = para(FIYAT[e.dataset.fiyat][e.closest('tr').dataset.tip]);
  const k = $('#ekstra'); k.hidden = !FIYAT.liste.length; $('#ekstra-not').hidden = !!FIYAT.liste.length;
  $('#ekstra-liste').replaceChildren(...FIYAT.liste.map(x => { const l = el('li'); l.append(el('span', x.k ? M.ek[x.k] : x.ad), el('b', para(x.fiyat))); return l; }));
};
const ilanYaz = () => {
  const k = $('#ilanlar'), f = $('#basvuru'), sec = $('#ik_poz'), once = sec.value;
  if (!ilanlar || !ilanlar.length) { f.hidden = true; k.replaceChildren(el('p', hata ? M.ik_hata : ilanlar ? M.ik_yok : M.ik_yuk, 'ik-bos')); return; }
  k.replaceChildren(...ilanlar.map(i => { const b = el('button', undefined, 'ilan'); b.type = 'button'; b.append(el('b', i.konu), el('span', `${i.sehir}, ${i.ulke}`)); if (i.aciklama) b.append(el('p', i.aciklama)); b.onclick = () => { sec.value = i.id; secili(); $('#ik_ad').focus(); }; b.dataset.id = i.id; return b; }));
  sec.replaceChildren(...ilanlar.map(i => { const o = el('option', `${i.konu} – ${i.sehir}, ${i.ulke}`); o.value = i.id; return o; }));
  if (ilanlar.some(i => i.id === once)) sec.value = once; f.hidden = false; secili();
};
const secili = () => { for (const b of document.querySelectorAll('.ilan')) b.setAttribute('aria-pressed', b.dataset.id === $('#ik_poz').value); };
$('#ik_poz').onchange = secili;

document.addEventListener('dil', e => { M = e.detail; fiyatYaz(); ilanYaz(); dosyaYaz(); });

const getir = async () => {
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000), y = await fetch(SUNUCU + 'siteVerisi', { signal: c.signal }); clearTimeout(t);
    if (!y.ok) throw Error(y.status); const v = await y.json();
    for (const [k, id] of [['dis', 'yalniz_harici'], ['icdis', 'daxili_harici']])
      for (const t in FIYAT[k]) FIYAT[k][t] = v.tipler?.[id]?.[t] || v.fiyatlar[id] || FIYAT[k][t];
    FIYAT.liste = v.ekstralar.map(x => ({ ...x, k: ESLE.find(([, r]) => r.test(x.ad))?.[0] })); for (const x of FIYAT.liste) if (x.k) FIYAT.ek[x.k] = x.fiyat;
    ilanlar = v.ilanlar; document.dispatchEvent(new CustomEvent('fiyat', { detail: FIYAT }));
  } catch { hata = true; }
  if (M) { fiyatYaz(); ilanYaz(); }
};
getir();

/* --- basvuru formu --- */
const form = $('#basvuru'), dosya = $('#ik_cv'), dugme = $('#ik_gonder'), sonuc = $('#ik_sonuc');
const dosyaYaz = () => { $('#ik_dosya').textContent = dosya.files[0]?.name || M.ik_sec; };
dosya.onchange = () => { dosyaYaz(); hataYaz('cv', ''); };
const ALAN = { ad: 'ik_ad', telefon: 'ik_tel', eposta: 'ik_ep', cv: 'ik_cv', cvBoyut: 'ik_cv', izin: 'ik_izin' };
const hataYaz = (k, m) => { const a = $('#' + ALAN[k]), h = $('#' + ALAN[k] + '_h'); h.textContent = m; if (m) a.setAttribute('aria-invalid', 'true'); else a.removeAttribute('aria-invalid'); };
for (const [k, id] of Object.entries(ALAN)) if (k !== 'cvBoyut') $('#' + id).addEventListener('input', () => hataYaz(k, ''));
const genel = (m, iyi) => { sonuc.textContent = m; sonuc.className = iyi ? 'iyi' : 'kotu'; sonuc.hidden = !m; };
form.addEventListener('submit', async e => {
  e.preventDefault(); if (dugme.disabled) return; genel('');
  const v = { ilanId: $('#ik_poz').value, ad: $('#ik_ad').value.trim(), telefon: $('#ik_tel').value.trim(), eposta: $('#ik_ep').value.trim(), mesaj: $('#ik_mes').value.trim(), izin: $('#ik_izin').checked, website: $('#ik_web').value, dil: document.documentElement.lang }, d = dosya.files[0];
  const h = [];
  if (v.ad.length < 3) h.push('ad'); if (v.telefon.replace(/\D/g, '').length < 7) h.push('telefon'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.eposta)) h.push('eposta');
  if (!d || !/\.(pdf|docx?)$/i.test(d.name)) h.push('cv'); else if (d.size > EN_BUYUK) h.push('cvBoyut'); if (!v.izin) h.push('izin');
  for (const k of ['ad', 'telefon', 'eposta', 'cv', 'izin']) hataYaz(k, ''); for (const k of h) hataYaz(k, M.ik_e[k]);
  if (h.length) return $('#' + ALAN[h[0]]).focus();
  dugme.disabled = true; dugme.textContent = M.ik_gid;
  try {
    v.cv = await new Promise((o, x) => { const r = new FileReader(); r.onload = () => o(r.result.split(',')[1]); r.onerror = x; r.readAsDataURL(d); });
    const y = await fetch(SUNUCU + 'isBasvurusu', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }), c = await y.json().catch(() => ({}));
    if (y.ok && c.tamam) { form.reset(); dosyaYaz(); secili(); genel(M.ik_tamam, true); }
    else if (ALAN[c.hata]) { hataYaz(c.hata, M.ik_e[c.hata]); $('#' + ALAN[c.hata]).focus(); }
    else genel(M.ik_e[c.hata] || M.ik_e.genel);
  } catch { genel(M.ik_e.genel); }
  dugme.disabled = false; dugme.textContent = M.ik_gonder;
});
}
