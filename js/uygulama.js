/* Nasıl Hizmet Alınır: müşteri uygulamasının sipariş ekranları.
   Ölçüler, renkler ve görseller uygulamadan; --u uygulamadaki 1 dp'dir.
   Gösterim ile elle deneme aynı düğmeleri kullanır: gösterimde parmak
   ziyaretçinin yerine basar. */
{
const $ = (s, k = document) => k.querySelector(s);
const app = $('#app'), sahne = $('#app-sahne'), parmak = $('#app-parmak'), liste = $('#si-adim'), durum = $('#si-durum');
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EKSTRA = { klima: 3, koltuk: 7, etir: .5, teker: .5, disk: 1, cila: 7 }; // uygulamadaki varsayılanlar
const TIPLER = ['cip', 'hetcbek', 'sedan', 'suv', 'pikap', 'minivan'];
let elle = false; // ziyaretçi ekrana dokunduysa gösterim kendiliğinden başlamaz
let M, F = { dis: { sedan: 6, suv: 7, cip: 8, hetcbek: 6, pikap: 10, minivan: 12 }, icdis: { sedan: 8, suv: 10, cip: 12, hetcbek: 8, pikap: 15, minivan: 20 }, ek: { ...EKSTRA } }, D, akis = 0, z = 0;
const sifir = () => ({ e: 0, unvan: false, tip: null, plaka: '', mod: null, ek: new Set() });
const para = p => { const [a, b] = p.toFixed(2).split('.'); return `<span class="para"><strong>${a}</strong><small>.${b}</small><img src="img/manat.webp" alt="₼"></span>`; };
/* Araç seçilmeden uygulamadaki gibi en düşük fiyat görünür. */
const yikamaF = k => D.tip ? F[k][D.tip] : Math.min(...Object.values(F[k]));
const toplam = () => (D.mod === 'dx' ? yikamaF('icdis') : D.mod === 'yx' ? yikamaF('dis') : 0) + [...D.ek].reduce((t, k) => t + F.ek[k], 0);
const HARITA = '<svg viewBox="0 0 370 165" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#eef1f5" d="M0 0h370v165H0z"/><path fill="#cfe9d3" d="M250 0h120v58H264zM0 92h62l10 40H0z"/><path fill="#a9d4f5" d="M300 118c26-8 50 6 70 0v47h-86z"/><g stroke="#fff" fill="none"><path stroke-width="13" d="M-10 46l392 44M118-10l-34 190"/><path stroke-width="8" d="M236-10l26 190M-10 118l300 10M176-10l-14 100M40-10l14 60M320 60l20 60"/></g><path stroke="#f6d77a" stroke-width="5" fill="none" d="M-10 46l392 44"/></svg>';
const PIN = '<svg class="pin" viewBox="0 0 24 32" aria-hidden="true"><path fill="#ea4335" d="M12 0a12 12 0 0112 12c0 9-12 20-12 20S0 21 0 12A12 12 0 0112 0z"/><circle cx="12" cy="12" r="4.500" fill="#7a1711"/></svg>';
const GERI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="#efe62b" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const sekme = n => `<div class="a-sekme">${[M.u.mode, M.u.extra, M.u.al.replace(/İ/g, 'i').toLocaleLowerCase(M.kod)].map((a, i) => `<span class="${i === n ? 'on' : ''}">${a}</span>`).join('')}</div>`;
const plaka = () => `<div class="a-plaka">${D.plaka || '10-AA-001'}</div>`;
const alt = (yazi, fiyat = true) => `<button type="button" class="a-cift tb" data-is="ileri"><span id="a-toplam">${fiyat ? para(toplam()) : ''}</span><b>${yazi}</b></button>`;
const baslik = b => `<div class="a-baslik"><b>${b}</b><img src="img/cizgi.webp" alt=""></div>`;
const harita = () => `<div class="a-harita ${D.unvan ? 'dolu' : ''}">${HARITA}${PIN}</div><button type="button" class="a-unvan" data-is="unvan"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1a2b4d" d="M12 2a7 7 0 017 7c0 5-7 13-7 13S5 14 5 9a7 7 0 017-7zm0 4.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z"/></svg></i><span><small>${M.u.unvan}</small><b>${D.unvan ? 'Sumqayıt, Azərbaycan' : '…'}</b></span><i class="ara"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM15.500 15.500L21 21" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></svg></i></button>`;
const kart = (k, ad, alti, f, sec) => `<button type="button" class="a-kart k-${k}" data-is="${alti ? 'mod' : 'ek'}" data-k="${k}" aria-pressed="${sec}"><b>${ad}</b>${alti ? `<em>${alti}</em>` : ''}${para(f)}</button>`;
const modlar = () => { const b = a => { const [x, ...y] = a.split(' '); return y.length ? `${x}<br>${y.join(' ')}` : x; }; return `<div class="a-iki">${kart('yx', b(M.u.yx), M.u.yuma, yikamaF('dis'), D.mod === 'yx')}${kart('dx', b(M.u.dx), M.u.yuma, yikamaF('icdis'), D.mod === 'dx')}</div>`; };
const satir = (a, f) => `<div class="a-satir"><b>${a}</b>${para(f)}</div>`;
const EKRAN = [
  () => `<div class="a-panel">${harita()}</div>${sekme(0)}<p class="a-yon"><em>${M.u.sec1.trim()}</em><br>${M.u.sec2}</p>${modlar()}<button type="button" class="a-btn tb" data-is="ileri">${M.u.ekleB}</button><div class="a-gelis"><b>${M.u.gv}</b><b>8 ${M.u.dq}</b></div>`,
  () => `${baslik(M.u.ekleB)}<div class="a-nisan"><i>AZ</i><span id="a-nisan" class="${D.plaka ? 'dolu' : ''}">${D.plaka || M.u.plaka}</span></div><div class="a-araclar">${TIPLER.map(t => `<button type="button" class="k-${t}" data-is="tip" data-k="${t}" aria-pressed="${D.tip === t}" aria-label="${M.tipler[t]}"><img src="img/kart-${t}.webp" alt=""></button>`).join('')}</div><button type="button" class="a-btn tb" data-is="ileri">${M.u.ekle}</button><span class="a-btn a-bos">${M.u.arac}</span>`,
  () => `<div class="a-panel">${harita()}</div>${plaka()}${sekme(0)}<p class="a-yon"><em>${M.u.sec1.trim()}</em><br>${M.u.sec2}</p>${modlar()}<button type="button" class="a-btn tb" data-is="ileri">${M.u.davam}</button><div class="a-gelis"><b>${M.u.gv}</b><b>8 ${M.u.dq}</b></div>`,
  () => `${baslik(M.u.extraB)}${plaka()}${sekme(1)}<div class="a-iki a-ek">${Object.keys(F.ek).map(k => kart(k, M.ek[k].toLocaleUpperCase(M.kod).split(' ').join('<br>'), '', F.ek[k], D.ek.has(k))).join('')}</div>${alt(M.u.davam)}`,
  () => `${baslik(M.u.al)}${plaka()}${sekme(2)}<div class="a-ozet"><h4>${M.u.mode}</h4>${satir(D.mod === 'yx' ? M.u.yx : M.u.dx, D.mod === 'yx' ? yikamaF('dis') : yikamaF('icdis'))}${D.ek.size ? `<h4>${M.u.extra}</h4><div class="a-kay">${[...D.ek].map(k => satir(M.ek[k].toLocaleUpperCase(M.kod), F.ek[k])).join('')}</div>` : ''}</div><p class="a-ode">${M.u.o1}<em>${M.u.o2}</em>${M.u.o3}<em>${M.u.o4}</em>${M.u.o5}</p>${alt(M.u.al)}<span class="a-iptal">${M.u.iptal}</span>`,
  () => `<span class="a-geri">${GERI}</span><div class="a-orta"><img src="img/ok.webp" alt=""><b>${M.u.mp}</b><strong>${M.u.ar}</strong><time id="a-sure">00:00</time></div>`,
  () => `<div class="a-orta a-oldu"><img src="img/ok.webp" alt=""><b>${M.u.es}</b><strong>${M.u.bu}</strong><div class="konfeti">${Array.from({ length: 30 }, (_, i) => `<i style="--a:${i * 12}deg;--m:${30 + i * 17 % 40}cqw;--r:${['#efe62b', '#fff', '#5c88c4'][i % 3]}"></i>`).join('')}</div></div>`,
];
const adimNo = () => Math.min(5, D.e);
const goster = kay => {
  clearInterval(z); const b = document.createElement('div'); b.className = 'a-ekran e' + D.e + (kay && !az ? ' gir' : ''); b.innerHTML = EKRAN[D.e](); sahne.replaceChildren(b);
  [...liste.children].forEach((l, i) => { l.classList.toggle('on', i === adimNo()); l.classList.toggle('gecti', i < adimNo() || D.e === 6); if (i === adimNo()) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
  durum.hidden = D.e !== 6; $('#si').classList.toggle('bitti', D.e === 6);
  if (D.e === 5) { let s = 0; const sure = () => { const t = $('#a-sure'); if (t) t.textContent = '00:' + String(s).padStart(2, '0'); if (s++ >= 4) { clearInterval(z); D.e = 6; goster(true); } }; sure(); z = setInterval(sure, 650); }
};
const yaz = async (metin, n) => { for (let i = 1; i <= metin.length; i++) { if (n !== akis || D.e !== 1) return; D.plaka = metin.slice(0, i); const e = $('#a-nisan'); if (e) { e.textContent = D.plaka; e.className = 'dolu'; } await new Promise(r => setTimeout(r, az ? 0 : 75)); } };
const git = e => { D.e = e; if (e >= 1) D.unvan = true; if (e >= 2) { D.tip ||= 'suv'; D.plaka = '10-AA-001'; } if (e >= 3) D.mod ||= 'dx'; goster(true); if (e === 1 && !D.plaka) yaz('10-AA-001', akis); };
const IS = {
  unvan() { D.unvan = true; goster(); },
  tip(k) { D.tip = k; for (const b of sahne.querySelectorAll('[data-is=tip]')) b.setAttribute('aria-pressed', b.dataset.k === k); },
  mod(k) { D.mod = k; for (const b of sahne.querySelectorAll('[data-is=mod]')) b.setAttribute('aria-pressed', b.dataset.k === k); },
  ek(k) { D.ek.has(k) ? D.ek.delete(k) : D.ek.add(k); $(`.k-${k}`, sahne).setAttribute('aria-pressed', D.ek.has(k)); $('#a-toplam').innerHTML = para(toplam()); },
  ileri() { if (D.e < 5) git(D.e + 1); },
};
/* Başlık ekranındaki yıkama kartı araç eklenmeden de basılabilir; seçim taşınır. */
sahne.addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (!b) return; if (e.isTrusted) dur(); IS[b.dataset.is](b.dataset.k); });
app.addEventListener('pointerdown', () => dur());
const dur = () => { elle = true; if (!parmak.hidden) akis++; parmak.hidden = true; };

/* --- gosterim --- */
const BASILACAK = [['.a-unvan', '.tb'], ['.k-suv', '.tb'], ['.k-dx', '.tb'], ['.a-ek .a-kart:nth-child(2)', '.a-ek .a-kart:nth-child(3)', '.tb'], ['.tb']];
const bekle = ms => new Promise(r => setTimeout(r, ms));
const oynat = async () => {
  const n = ++akis; D = sifir(); goster(); parmak.hidden = false; parmak.style.transform = ''; await bekle(700);
  for (let e = 0; e < 5; e++) {
    if (e === 1) await bekle(1000);
    for (const s of BASILACAK[e]) {
      if (n !== akis) return; const h = $(s, sahne); if (!h) continue; const a = app.getBoundingClientRect(), r = h.getBoundingClientRect();
      parmak.style.transform = `translate(${r.left - a.left + r.width * .62}px,${r.top - a.top + r.height * .6}px)`; await bekle(800); if (n !== akis) return;
      parmak.classList.add('bas'); await bekle(170); parmak.classList.remove('bas'); if (n !== akis) return; $(s, sahne)?.click(); await bekle(s === '.tb' ? 750 : 420);
    }
  }
  if (n === akis) parmak.hidden = true;
};
const basla = () => { elle = true; akis++; parmak.hidden = true; D = sifir(); goster(true); };
$('#si-oynat').onclick = oynat; $('#si-dene').onclick = () => { basla(); if (innerWidth < 901) app.scrollIntoView({ block: 'center', behavior: az ? 'auto' : 'smooth' }); };
liste.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; elle = true; akis++; parmak.hidden = true; const i = [...liste.children].indexOf(b.parentNode); if (i === 0) D = sifir(); if (D.e === 6 || !D) D = sifir(); git(i); });
document.addEventListener('dil', e => {
  M = e.detail; liste.replaceChildren(...M.si.map(([b, p]) => { const l = document.createElement('li'), d = document.createElement('button'), s = document.createElement('strong'), k = document.createElement('span'); d.type = 'button'; s.textContent = b; k.textContent = p; d.append(s, k); l.append(d); return l; }));
  D ||= sifir(); goster();
});
document.addEventListener('fiyat', e => { F = { dis: e.detail.dis, icdis: e.detail.icdis, ek: Object.keys(e.detail.ek).length ? { ...e.detail.ek } : { ...EKSTRA } }; if (D) for (const k of D.ek) if (!(k in F.ek)) D.ek.delete(k); if (D && M && D.e < 5) goster(); });
if (!az) { let oldu = false; new IntersectionObserver(([g]) => { if (g.isIntersecting && !oldu) { oldu = true; if (!elle) oynat(); } else if (!g.isIntersecting && !parmak.hidden) { akis++; parmak.hidden = true; oldu = false; D = sifir(); goster(); } }, { threshold: .55 }).observe(app); }
}
