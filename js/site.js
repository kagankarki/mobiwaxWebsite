{
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --- dil --- */
let dil = [new URLSearchParams(location.search).get('lang'), Cerez.oku('dil'), ...(navigator.languages || []).map(d => d.slice(0, 2))].find(d => METINLER[d]) || 'az';
let M = METINLER[dil], adim = 0, tip = 'suv';

const cevir = window.cevir = () => {
  M = METINLER[dil]; document.documentElement.lang = dil; document.title = M.title;
  for (const e of $$('[data-i]')) if (M[e.dataset.i]) e.textContent = M[e.dataset.i];
  for (const e of $$('[data-ia]')) e.setAttribute(e.tagName === 'IMG' ? 'alt' : 'aria-label', M[e.dataset.ia]);
  for (const e of $$('[data-il]')) e.setAttribute('aria-label', M[e.dataset.il]);
  for (const e of $$('[data-u]')) e.textContent = M.u[e.dataset.u];
  $$('#sehneler figcaption').forEach((c, i) => { const b = document.createElement('b'); b.textContent = M.g[i][0]; c.replaceChildren(b, M.g[i][1]); });
  if ($('#bildirimler')) $('#bildirimler').replaceChildren(...M.n.map(n => { const d = document.createElement('div'), s = document.createElement('small'), p = document.createElement('p'); s.textContent = 'mobi WAX · ' + M.simdi; p.textContent = n; d.insertAdjacentHTML('afterbegin', '<img src="img/icon.svg" alt="">'); d.append(s, p); return d; }));
  const ip = $('#ipucu'); ip.textContent = ip.textContent.replace('{n}', ip.dataset.n || '');
  for (const b of $$('.diller button')) b.setAttribute('aria-pressed', b.dataset.dil === dil);
  $('#haber').href = 'mailto:support@waxmobi.com?subject=' + encodeURIComponent(M.c_konu);
};
const metinleriKur = () => {
  cevir();
  $('#adimlar').replaceChildren(...M.adimlar.map(([b, p], i) => { const li = document.createElement('li'), h = document.createElement('h3'), t = document.createElement('p'); li.dataset.n = i; h.textContent = b; t.textContent = p; li.append(h, t); goz.observe(li); return li; }));
  $('#sss').replaceChildren(...M.sss.map(([s, c], i) => { const d = document.createElement('details'), b = document.createElement('summary'), p = document.createElement('p'); d.open = !i; b.textContent = s; b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M5 9l8 8 8-8" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'); p.textContent = c; d.append(b, p); return d; }));
  $('#tipler').replaceChildren(...Object.entries(M.tipler).map(([k, a]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a; b.setAttribute('aria-pressed', k === tip); b.onclick = () => aracSec(k); return b; }));
  adimGoster(adim); fiyat(); suHesap();
};
for (const b of $$('.diller button')) b.onclick = () => { dil = b.dataset.dil; Cerez.yaz('dil', dil, 365); metinleriKur(); Cerez.cevir(M); };

/* --- ust cubuk --- */
const bas = $('#bas'), kaydi = () => bas.classList.toggle('dolu', scrollY > innerHeight * .6); addEventListener('scroll', kaydi, { passive: true }); kaydi();
$('#yil').textContent = new Date().getFullYear();

/* --- adimlar: telefon, kaydirdikca uygulamadaki ekrana gecer --- */
$('#ikonlar').innerHTML = [1, 2, 3, 4, 5].map(n => `<span><img src="img/adim${n}.webp" alt=""></span>`).join('');
const YOL = 'M40 190C40 130 120 150 120 100S210 90 210 40';
const adimGoster = i => {
  adim = i; const a = M.adimlar[i]; $('#t_baslik').textContent = a[2]; $('#t_metin').textContent = a[3];
  $$('#ikonlar span').forEach((s, n) => s.classList.toggle('on', n === i)); $$('#adimlar li').forEach((l, n) => l.classList.toggle('on', n === i));
  $('#t_gorsel').innerHTML = i === 1
    ? `<svg viewBox="0 0 250 230"><path d="${YOL}" fill="none" stroke="#2f8bff" stroke-width="12" stroke-linecap="round"/><path d="${YOL}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 9" stroke-linecap="round"/><circle cx="210" cy="40" r="15" fill="#ffe600"/><circle cx="210" cy="40" r="6" fill="#071542"/><image href="img/pin.webp" width="54" height="70" x="${azHareket ? 93 : -27}" y="${azHareket ? 30 : -70}">${azHareket ? '' : `<animateMotion dur="4s" repeatCount="indefinite" path="${YOL}" calcMode="spline" keyTimes="0;.85;1" keyPoints="0;1;1" keySplines=".4 0 .3 1;0 0 1 1"/>`}</image></svg>`
    : i === 3 ? `<div class="isler">${[M.u.dx, ...M.isler].map((a, n) => `<div style="--n:${n}"><span>${a}</span><i></i></div>`).join('')}</div>`
    : i === 4 ? `<div class="odeme"><img src="img/adim5.webp" alt=""><strong>7.00 ₼</strong><em>+190 ${M.litr}</em></div>`
    : `<img src="img/adim${i + 1}.webp" alt="">`;
};
const goz = new IntersectionObserver(g => { for (const x of g) if (x.isIntersecting && +x.target.dataset.n !== adim) adimGoster(+x.target.dataset.n); }, { rootMargin: matchMedia('(max-width: 700px)').matches ? '-72% 0px -27% 0px' : '-49% 0px -50% 0px' });

/* --- qiymet --- */
const arac = $('#arac');
const aracSec = k => { if (k === tip) return; tip = k; [...$('#tipler').children].forEach((b, i) => b.setAttribute('aria-pressed', Object.keys(M.tipler)[i] === k)); arac.classList.add('degis'); const y = new Image(); y.onload = () => setTimeout(() => { if (tip === k) { arac.src = y.src; arac.classList.remove('degis'); } }, azHareket ? 0 : 200); y.src = `img/${k}.webp`; fiyat(); };
const fiyat = () => { const m = $('[name=mod]:checked'); $('#toplam').textContent = m.value + ' ₼'; $('#ozet').textContent = `${M.tipler[tip]}, ${M[m.nextElementSibling.dataset.i].toLocaleLowerCase(dil)}`; };
for (const m of $$('[name=mod]')) m.onchange = fiyat;

/* --- su: dalgalanan yuzey, seviye tasarrufa gore --- */
const su = $('#su'), sc = $('#suyuzu'), s2 = sc.getContext('2d'), ay = $('#ay'), N = 90;
let W = 1, H = 1, dalga = new Float32Array(N), hiz = new Float32Array(N), seviye = .3, hedef = .4, sayi = 0, sayiH = 0, t0 = 0, baloncuk = [], suGor = false, suDon = false, samandira = .74, egim = 0, egimH = 0;
const suHesap = () => { const n = +ay.value; sayiH = n * 190 * 12; hedef = .47 + n * .017; $('#ayout').textContent = n; $('#hediye').textContent = Math.floor(sayiH / 950); if (azHareket || !suDon) { sayi = sayiH; seviye = hedef; litreYaz(); } if (azHareket) suCiz(0); };
const litreYaz = () => { $('#litre').textContent = Math.round(sayi).toLocaleString(dil === 'en' ? 'en' : 'ru').replace(/\u00a0/g, '\u202f'); };
const carp = (x, g) => { const i = Math.round(x / W * (N - 1)); for (let k = -3; k <= 3; k++) if (hiz[i + k] !== undefined) hiz[i + k] += g * (1 - Math.abs(k) / 4); };
ay.oninput = () => { suHesap(); carp(W * .3, 9); carp(W * .8, -7); };
const suBoy = () => { const r = su.getBoundingClientRect(), o = Math.min(devicePixelRatio || 1, 1.5); W = r.width; H = r.height; sc.width = W * o; sc.height = H * o; s2.setTransform(o, 0, 0, o, 0, 0); suCiz(t0); };
const yuzey = (i, t) => H * (1 - seviye) - (i / (N - 1) - .5) * W * egim + dalga[i] + Math.sin(i * .16 + t * .0011) * 7 + Math.sin(i * .07 - t * .0007) * 9;
const egri = (t, d) => { s2.beginPath(); s2.moveTo(0, H); for (let i = 0; i < N; i++) s2.lineTo(i / (N - 1) * W, yuzey(i, t + d * 900) - d); s2.lineTo(W, H); s2.closePath(); };
const suCiz = t => {
  s2.clearRect(0, 0, W, H); const u = H * (1 - seviye);
  egri(t, 24); s2.fillStyle = '#9cc9ff'; s2.fill();
  egri(t, 12); s2.fillStyle = '#4c9dff'; s2.fill();
  // samandira: logonun sari tiki suda yuzuyor
  const i = Math.round(samandira * (N - 1)), sx = samandira * W, sy = yuzey(i, t), e = Math.atan2(yuzey(Math.min(N - 1, i + 3), t) - yuzey(i - 3, t), 6 / (N - 1) * W), b = Math.min(W, 1100) * .00011;
  s2.save(); s2.translate(sx, sy); s2.rotate(e * .8); s2.scale(b * 1.2, b * 1.2); s2.translate(-1400, -1500); s2.fillStyle = '#ffe600'; s2.fill(TIK); s2.restore();
  egri(t, 0); const g = s2.createLinearGradient(0, u, 0, H); g.addColorStop(0, 'rgba(11,92,240,.93)'); g.addColorStop(1, '#062a9c'); s2.fillStyle = g; s2.fill();
  s2.strokeStyle = 'rgba(255,255,255,.35)'; s2.lineWidth = 2; for (const p of baloncuk) { s2.beginPath(); s2.arc(p.x, p.y, p.r, 0, 7); s2.stroke(); }
};
const TIK = new Path2D('M1958 615s-506 1052-507 1052c-1 0-40 71-91 28l-397-325-117-107c-6-5-9-11-9-19-1-14 1-34 14-59l54-120s34-44 71-13l299 223s41 19 66-11l404-773s22-28 50-28l147 87s31 27 16 65z');
const suDongu = t => {
  if (!suGor || document.hidden) { suDon = false; return; } t0 = t;
  for (let i = 0; i < N; i++) { const l = dalga[i - 1] ?? dalga[i], r = dalga[i + 1] ?? dalga[i]; hiz[i] = (hiz[i] + (l + r - 2 * dalga[i]) * .19 - dalga[i] * .012) * .982; } for (let i = 0; i < N; i++) dalga[i] += hiz[i];
  egim += (egimH - egim) * .06; seviye += (hedef - seviye) * .04; if (Math.abs(sayiH - sayi) > .5) { sayi += (sayiH - sayi) * .1; if (Math.abs(sayiH - sayi) < 2) sayi = sayiH; litreYaz(); }
  if (Math.random() < .05 && baloncuk.length < 16) baloncuk.push({ x: Math.random() * W, y: H + 10, r: 3 + Math.random() * 9, v: .7 + Math.random() }); baloncuk = baloncuk.filter(p => (p.y -= p.v, p.x += Math.sin(p.y * .03) * .5, p.y > H * (1 - seviye) + 26));
  suCiz(t); requestAnimationFrame(suDongu);
};
let sx = null; su.addEventListener('pointermove', e => { const r = su.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (sx !== null && Math.abs(y - H * (1 - seviye)) < 110) carp(x, Math.max(-5, Math.min(5, (x - sx) * .16))); sx = x; });
su.addEventListener('pointerdown', e => { if (e.target !== ay) carp(e.clientX - su.getBoundingClientRect().left, 16); });
new ResizeObserver(suBoy).observe(su);

/* --- ekip fotografindaki buhar --- */
const b2 = $('#buhar2'), c2 = b2.getContext('2d'); let p2 = [], g2 = false, d2 = false;
const buhar2 = () => {
  if (!g2 || document.hidden) { d2 = false; return; } const r = b2.getBoundingClientRect(); if (b2.width !== Math.round(r.width * .6)) { b2.width = Math.round(r.width * .6); b2.height = Math.round(r.height * .6); }
  const w = b2.width, h = b2.height, s = Math.max(w / 853, h / 1204), ox = (w - 853 * s) / 2, oy = (h - 1204 * s) * .06;
  if (p2.length < 46 && Math.random() < .55) p2.push({ x: ox + 505 * s, y: oy + 560 * s, vx: .3 + Math.random() * .9, vy: -.5 - Math.random() * .7, r: 7, o: .6 });
  c2.clearRect(0, 0, w, h); p2 = p2.filter(p => p.o > .02); for (const p of p2) { p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += .75; p.o -= .0062; c2.globalAlpha = p.o; c2.drawImage(PUF, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
  requestAnimationFrame(buhar2);
};
if (!azHareket) {
  new IntersectionObserver(([g]) => { suGor = g.isIntersecting; if (suGor && !suDon) { suDon = true; requestAnimationFrame(suDongu); } }).observe(su);
  new IntersectionObserver(([g]) => { g2 = g.isIntersecting; if (g2 && !d2) { d2 = true; requestAnimationFrame(buhar2); } }).observe(b2);
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (suGor && !suDon) { suDon = true; requestAnimationFrame(suDongu); } if (g2 && !d2) { d2 = true; requestAnimationFrame(buhar2); } });
}
/* --- uygulama sahneleri: yalnizca gorunurken oynar --- */
const seh = $('#sehneler'); let sehZ = 0;
$('#konfeti').innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="--a:${i * 13.8}deg;--m:${28 + i * 17 % 34}cqw;--r:${['#ffe600', '#fff', '#2f8bff'][i % 3]}"></i>`).join('');
if (!azHareket) new IntersectionObserver(([g]) => {
  seh.classList.toggle('oyna', g.isIntersecting); clearInterval(sehZ);
  if (g.isIntersecting) { const b = performance.now(); sehZ = setInterval(() => { const s = (performance.now() - b) / 1000, k = s % 8, l = s % 7; $('#kronometre').textContent = '00:' + String(Math.min(12, Math.floor(k * 3))).padStart(2, '0'); $('#lit').textContent = Math.round(950 * Math.min(1, Math.max(0, l - .4) / 3.4)); }, 80); }
}, { threshold: .15 }).observe(seh);

/* --- menu --- */
const ma = $('#menuac'), menuK = a => { ma.setAttribute('aria-expanded', a); bas.classList.toggle('acik', a); document.documentElement.classList.toggle('kilit', a); };
ma.onclick = () => menuK(ma.getAttribute('aria-expanded') !== 'true');
$('#menu').addEventListener('click', e => { if (e.target.closest('a')) menuK(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && bas.classList.contains('acik')) { menuK(false); ma.focus(); } });
matchMedia('(min-width: 901px)').addEventListener('change', () => menuK(false));

/* --- adres kopyalama ve kisa bildirim --- */
let bz; const bildir = window.bildir = m => { const b = $('#bildirim'); b.textContent = m; b.classList.add('on'); clearTimeout(bz); bz = setTimeout(() => b.classList.remove('on'), 2200); };
$('#kopya').onclick = async () => { try { await navigator.clipboard.writeText('support@waxmobi.com'); bildir(M.kopyalandi); } catch { bildir('support@waxmobi.com'); } };

/* --- fiyat: telefonda araci kaydirarak degistir --- */
{ const a = $('.sahne-arac'); let b = null; const k = Object.keys(M.tipler);
  a.addEventListener('pointerdown', e => b = e.clientX); addEventListener('pointerup', e => { if (b === null) return; const d = e.clientX - b; b = null; if (Math.abs(d) > 40) aracSec(k[(k.indexOf(tip) + (d < 0 ? 1 : k.length - 1)) % k.length]); }); addEventListener('pointercancel', () => b = null);
  new IntersectionObserver((g, o) => { if (g[0].isIntersecting) { o.disconnect(); for (const n of k) new Image().src = `img/${n}.webp`; } }, { rootMargin: '300px' }).observe(a); }

/* --- telefonu egince su da egilir (izin istemeyen cihazlarda) --- */
if (!azHareket && 'DeviceOrientationEvent' in window && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', e => { if (suGor && e.gamma !== null) egimH = Math.max(-.22, Math.min(.22, Math.tan(e.gamma * Math.PI / 180) * .5)); });

metinleriKur(); Cerez.kur(M);
}
