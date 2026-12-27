/* Ana sahne: kirli aracı buharla yıkama.
   Sahne WebGL ile çiziliyor. "Yıkandı" bilgisi küçük bir 2B tuvalde tutuluyor;
   gölgelendirici çamuru o tuvale ve araç maskesine göre siliyor. */
{
const bolum = document.getElementById('yika'), tuval = document.getElementById('sahne'), buharT = document.getElementById('buhar');
const tabanca = document.getElementById('tabanca'), yuzdeEl = document.getElementById('yuzde'), dolu = document.getElementById('dolu');
const ipucu = document.getElementById('ipucu'), oto = document.getElementById('otomatik'), sesD = document.getElementById('ses');
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DW = 2048, DH = 1070, ARAC = { x: .465, y: .322, w: .432, h: .462 }; // aracın görseldeki yeri

/* --- yikanan alan --- */
const iz = document.createElement('canvas'); iz.width = 512; iz.height = 268;
const izc = iz.getContext('2d', { willReadFrequently: true });
const minik = document.createElement('canvas'); minik.width = 96; minik.height = 50;
const minikc = minik.getContext('2d', { willReadFrequently: true });
let hucreler = [];
const firca = document.createElement('canvas'); firca.width = firca.height = 64;
{ const c = firca.getContext('2d'), g = c.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(.55, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
const sifirla = () => { izc.globalCompositeOperation = 'source-over'; izc.fillStyle = '#000'; izc.fillRect(0, 0, 512, 268); izc.globalCompositeOperation = 'lighter'; };
sifirla();

/* --- yerlesim: ekran <-> gorsel --- */
const baslik = document.querySelector('.baslik'), panel = document.querySelector('.yika-panel'), parmak = document.getElementById('parmak'), tik = document.getElementById('tik'), paylas = document.getElementById('paylas');
let yer = { s: 1, x: 0, y: 0 }, G = 1, Y = 1, oran = 1, kalite = 1;
const BO = matchMedia('(pointer: coarse)').matches ? .5 : .75; // buhar tuvalinin çözünürlüğü
const yerlestir = () => {
  const r = bolum.getBoundingClientRect(); G = r.width; Y = r.height;
  oran = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(3.2e6 / (G * Y))) * kalite;
  if (G / Y > 1.15 && (G > 900 || Y < 520)) {
    const s = Math.max(G / DW, Y / DH); yer = { s, x: (G - DW * s) * .92, y: (Y - DH * s) * .6 };
  } else {
    // Dik ekran: araç, başlık ile panelin arasında kalan boşluğa sığdırılır.
    const u = baslik.offsetTop + baslik.offsetHeight + 8, a = panel.offsetTop - 14, bos = Math.max(120, a - u);
    const s = Math.min(G * .98 / (ARAC.w * DW), bos / (ARAC.h * DH)); yer = { s, x: G / 2 - (ARAC.x + ARAC.w / 2) * DW * s, y: (u + a) / 2 - (ARAC.y + ARAC.h / 2) * DH * s };
  }
  tuval.width = G * oran; tuval.height = Y * oran; buharT.width = G * BO; buharT.height = Y * BO; ciz = true;
  const [ax, ay] = ekrana(ARAC.x + ARAC.w / 2, ARAC.y + ARAC.h * .5); for (const e of [parmak, tik]) { e.style.left = ax + 'px'; e.style.top = ay + 'px'; }
};
const gorsele = (x, y) => [(x - yer.x) / (DW * yer.s), (y - yer.y) / (DH * yer.s)];
const ekrana = (u, v) => [u * DW * yer.s + yer.x, v * DH * yer.s + yer.y];

/* --- WebGL --- */
let gl, prog, kon = {}, izDoku, ciz = true, parla = -1;
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
/* Çamurun dokusu pahalı bir gürültü hesabı. Her karede yeniden hesaplamak
   ucuz telefonları zorladığı için açılışta bir kez dokuya çiziliyor:
   R kir yoğunluğu, G leke, B ince doku, A su damlası. */
const KUTU = [ARAC.x - .012, ARAC.y - .02, ARAC.w + .024, ARAC.h + .04];
const DOKU_FS = `precision highp float;uniform vec4 kutu;uniform vec2 dboy;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){vec2 uv=kutu.xy+gl_FragCoord.xy/dboy*kutu.zw;vec2 p=uv*vec2(2048./1070.,1.);
 float alt=smoothstep(.46,.76,uv.y),toz=fbm(p*vec2(9.,13.)),leke=fbm(p*vec2(17.,21.)+7.),ince=fbm(p*95.),akma=fbm(vec2(p.x*62.,p.y*5.));
 float cam=smoothstep(.56-.2*alt,.7-.14*alt,leke+.16*(ince-.5)+.12*(akma-.5));
 float sic=smoothstep(.70-.08*alt,.76-.08*alt,n(p*78.)*.62+n(p*41.+9.)*.42);
 gl_FragColor=vec4(clamp(.40+.42*toz+.22*alt+.16*(akma-.45)+cam*.62+sic*.35,0.,.965),leke,ince,smoothstep(.80,.86,n(p*150.)));}`;
const FS = `precision mediump float;
uniform sampler2D sahne,maske,iz,camur;uniform highp vec2 boy,kay;uniform highp float olc,yuk;uniform float parla;uniform highp vec4 kutu;
void main(){
 highp vec2 uv=(vec2(gl_FragCoord.x,yuk-gl_FragCoord.y)-kay)/(boy*olc);vec2 k=clamp(uv,vec2(.001),vec2(.999));
 vec3 c=texture2D(sahne,k).rgb;float m=texture2D(maske,k).r;
 float dis=max(max(-uv.y,uv.y-1.),0.);c=mix(c,vec3(.016,.063,.227),smoothstep(0.,.22,dis));
 if(m>.004){
  vec4 g=texture2D(camur,(uv-kutu.xy)/kutu.zw);float kir=g.r,leke=g.g,ince=g.b;
  float w=texture2D(iz,k).r,alt=smoothstep(.46,.76,uv.y);
  float cam=smoothstep(.56-.2*alt,.7-.14*alt,leke+.16*(ince-.5));
  float t=smoothstep(.24,.62,w+(leke-.5)*.42+(ince-.5)*.18);
  float l=dot(c,vec3(.3,.5,.2)),x=max(l-.32,0.);
  vec3 cm=mix(vec3(.60,.50,.375),vec3(.27,.185,.115),clamp(cam*.85+alt*.25+(ince-.5)*.5,0.,1.));
  vec3 kirli=mix(c,cm*(.34+1.25*l)*(.86+.3*ince)+max(l-.66,0.)*vec3(.75,.68,.5),kir);
  vec3 temiz=c*1.06+x*x*vec3(.12,.2,.3)+g.a*step(.02,t)*(1.-smoothstep(.75,1.,w))*vec3(.14,.2,.27);
  float kopuk=smoothstep(.02,.4,t)*(1.-smoothstep(.55,1.,t));
  vec3 s=mix(kirli,temiz,t);s=mix(s,vec3(.80,.86,.94)*(.55+.55*ince),kopuk*.5*smoothstep(.35,.65,ince));
  float b=(uv.x+uv.y*.35)-parla;s+=exp(-b*b*900.)*vec3(.55,.7,.95)*(.25+l);
  c=mix(c,s,m);
 }
 gl_FragColor=vec4(c,1.);}`;
const derle = (t, k) => { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
const ayar = () => { for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); };
const doku = (n, kaynak) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); ayar(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, kaynak); return t; };
const yukle = a => new Promise((tamam, hata) => { const i = new Image(); i.onload = () => tamam(i); i.onerror = hata; i.src = a; });
let gorseller;
const glKur = () => {
  const kur = fs => { const p = gl.createProgram(); gl.attachShader(p, derle(gl.VERTEX_SHADER, VS)); gl.attachShader(p, derle(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); gl.useProgram(p); return p; };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const dp = kur(DOKU_FS), dw = 1024, dh = 576, cam = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, cam); ayar(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, dw, dh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const cerceve = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, cerceve); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cam, 0); gl.viewport(0, 0, dw, dh);
  gl.uniform4f(gl.getUniformLocation(dp, 'kutu'), ...KUTU); gl.uniform2f(gl.getUniformLocation(dp, 'dboy'), dw, dh); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  prog = kur(FS); gl.uniform4f(gl.getUniformLocation(prog, 'kutu'), ...KUTU); gl.uniform1i(gl.getUniformLocation(prog, 'camur'), 3);
  doku(0, gorseller[0]); doku(1, gorseller[1]); izDoku = doku(2, iz);
  for (const a of ['sahne', 'maske', 'iz', 'boy', 'kay', 'olc', 'yuk', 'parla']) kon[a] = gl.getUniformLocation(prog, a);
  gl.uniform1i(kon.sahne, 0); gl.uniform1i(kon.maske, 1); gl.uniform1i(kon.iz, 2); gl.uniform2f(kon.boy, DW, DH); ciz = true;
};
const sahneCiz = () => {
  gl.viewport(0, 0, tuval.width, tuval.height); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, izDoku);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, iz);
  gl.uniform2f(kon.kay, yer.x * oran, yer.y * oran); gl.uniform1f(kon.olc, yer.s * oran); gl.uniform1f(kon.yuk, tuval.height); gl.uniform1f(kon.parla, parla);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};

/* --- buhar parcaciklari --- */
const bc = buharT.getContext('2d'), puf = document.createElement('canvas'); puf.width = puf.height = 128;
{ const c = puf.getContext('2d'); for (let i = 0; i < 16; i++) { const x = 64 + Math.cos(i * 2.4) * i * 1.9, y = 64 + Math.sin(i * 2.4) * i * 1.9, r = 34 - i * .7, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(240,247,255,.11)'); g.addColorStop(1, 'rgba(240,247,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); } }
window.PUF = puf;
let parca = [];
const pufla = (x, y, n, guc = 1) => { for (let i = 0; i < n && parca.length < 170; i++) { const a = Math.random() * 6.28; parca.push({ x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 14, vx: Math.cos(a) * 1.5 * guc - .5, vy: Math.sin(a) * 1.1 * guc - 1.1, r: 20 + Math.random() * 26, o: .95, d: .012 + Math.random() * .014, a }); } };
const buharCiz = () => {
  bc.setTransform(BO, 0, 0, BO, 0, 0); bc.clearRect(0, 0, G, Y); parca = parca.filter(p => p.o > .02);
  for (const p of parca) { p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy * .985 - .015; p.r += 1.5; p.o -= p.d; bc.globalAlpha = Math.min(1, p.o); bc.drawImage(puf, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
  bc.globalAlpha = 1;
};

/* --- yikama --- */
let basla0 = 0, sure = 0, kendi = false;
let son = null, oran100 = 0, bitti = false, kirliIz = false, sayac = 0;
const vur = (u, v) => { const r = 512 * .046 * (G > 900 ? 1 : 1.12); izc.drawImage(firca, u * 512 - r, v * 268 - r, r * 2, r * 2); kirliIz = ciz = true; };
const yika = (x, y, basla) => {
  const [u, v] = gorsele(x, y); if (basla || !son) son = [u, v];
  const n = Math.max(1, Math.min(40, Math.ceil(Math.hypot((u - son[0]) * 512, (v - son[1]) * 268) / 5)));
  for (let i = 1; i <= n; i++) vur(son[0] + (u - son[0]) * i / n, son[1] + (v - son[1]) * i / n);
  son = [u, v];
  const icinde = u > ARAC.x - .03 && u < ARAC.x + ARAC.w + .03 && v > ARAC.y - .05 && v < ARAC.y + ARAC.h + .05;
  if (icinde && !azHareket) pufla(x, y, 3);
  if (icinde) tisla();
};
const goster = o => { yuzdeEl.textContent = Math.round(o * 100) + '%'; dolu.style.transform = `scaleX(${o})`; };
const olc = () => {
  minikc.drawImage(iz, 0, 0, 96, 50); const d = minikc.getImageData(0, 0, 96, 50).data; let t = 0;
  for (const i of hucreler) t += d[i * 4] > 105 ? 1 : 0;
  oran100 = hucreler.length ? t / hucreler.length : 0;
  if (oran100 > .88 && !bitti) tamamla(); goster(bitti ? 1 : oran100);
};
const tamamla = () => {
  bitti = true; otoYol = null; goster(1); izc.fillStyle = '#fff'; izc.fillRect(0, 0, 512, 268); ciz = true; if (!azHareket) parla = .3;
  sure = kendi && basla0 ? Math.max(1, Math.round((performance.now() - basla0) / 1000)) : 0;
  oto.dataset.i = 'tekrar'; ipucu.dataset.i = sure ? 'bitti_s' : 'bitti'; ipucu.dataset.n = sure; bolum.classList.add('bitti'); paylas.hidden = false; if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(35); window.cevir?.();
};
const kirlet = () => { sifirla(); bitti = false; basla0 = 0; kendi = false; bolum.classList.remove('bitti'); paylas.hidden = true; son = null; parla = -1; oto.dataset.i = 'otomatik'; ipucu.dataset.i = dokunmatik ? 'ipucu_m' : 'ipucu'; window.cevir?.(); goster(0); ciz = true; };

/* --- kendi kendine yikama --- */
let otoYol = null;
const zikzak = () => { const y = [], s = 10; for (let i = 0; i <= s; i++) { const v = ARAC.y + .01 + (ARAC.h - .01) * i / s, a = ARAC.x, b = ARAC.x + ARAC.w; y.push(i % 2 ? [b, v] : [a, v], i % 2 ? [a, v] : [b, v]); } return y; };
const otoBasla = (yol, hiz) => { const p = [yol[0]]; for (let i = 1; i < yol.length; i++) { const [a, b] = [yol[i - 1], yol[i]], n = Math.max(1, Math.round(Math.hypot((b[0] - a[0]) * 1.9, b[1] - a[1]) / hiz)); for (let k = 1; k <= n; k++) p.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } otoYol = p; son = null; };
oto.addEventListener('click', () => { if (bitti) return kirlet(); if (azHareket) { izc.fillStyle = '#fff'; izc.fillRect(0, 0, 512, 268); return tamamla(); } kendi = false; parmak.hidden = true; otoBasla(zikzak(), .02); });
const elle = () => { if (!basla0) basla0 = performance.now(); kendi = true; parmak.hidden = true; };
paylas.addEventListener('click', async () => {
  const m = METINLER[document.documentElement.lang], url = location.origin + location.pathname + '?lang=' + document.documentElement.lang, text = sure ? m.pay_s.replace('{n}', sure) : m.pay;
  try { if (navigator.share) await navigator.share({ title: 'Waxmobi', text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); window.bildir?.(m.kopyalandi); } } catch {}
});

/* --- isaretci --- */
let dokunmatik = matchMedia('(pointer: coarse)').matches, basili = false;
if (dokunmatik) ipucu.dataset.i = 'ipucu_m';
const nokta = e => { const r = bolum.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const tabancaYer = (x, y) => { tabanca.style.transform = `translate(${x - 4}px,${y - 14}px)`; tabanca.style.opacity = 1; };
const dugmede = e => e.target.closest?.('button,a');
bolum.addEventListener('pointerdown', e => { if (dugmede(e)) return; if (bitti) return; basili = true; otoYol = null; const [x, y] = nokta(e); if (e.pointerType === 'mouse') elle(); yika(x, y, true); });
bolum.addEventListener('pointermove', e => {
  const [x, y] = nokta(e);
  if (e.pointerType === 'mouse') { if (dugmede(e)) { tabanca.style.opacity = 0; son = null; return; } if (otoYol) return; tabancaYer(x, y); if (!bitti) { const [u, v] = gorsele(x, y); if (u > ARAC.x && v > ARAC.y && v < ARAC.y + ARAC.h) elle(); } yika(x, y); }
  else if (basili) { elle(); yika(x, y); }
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { basili = false; if (dokunmatik) son = null; });
bolum.addEventListener('pointerleave', () => { son = null; tabanca.style.opacity = 0; });

/* --- ses: istenirse, buhar tislamasi --- */
let ac, kazanc;
sesD.addEventListener('click', () => {
  const acik = sesD.getAttribute('aria-pressed') !== 'true'; sesD.setAttribute('aria-pressed', acik);
  if (!ac && acik) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const k = ac.createBufferSource(), f = ac.createBiquadFilter(); k.buffer = b; k.loop = true; f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = .6; kazanc = ac.createGain(); kazanc.gain.value = 0; k.connect(f).connect(kazanc).connect(ac.destination); k.start();
  }
  if (acik) { ac.resume(); tisla(); }
});
const tisla = () => { if (!ac || sesD.getAttribute('aria-pressed') !== 'true') return; const g = kazanc.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.11, t, .03); g.setTargetAtTime(0, t + .12, .16); };

/* --- dongu: yalnizca sahne gorunurken --- */
let gorunur = true, donuyor = false, yavas = 16; // yavaş cihazda çözünürlük kendiliğinden düşer
const dongu = () => {
  if (!gorunur || document.hidden) { donuyor = false; return; }
  if (otoYol) { for (let i = 0; i < 2 && otoYol?.length; i++) { const [u, v] = otoYol.shift(), [x, y] = ekrana(u, v); yika(x, y); tabancaYer(x, y); } if (otoYol && !otoYol.length) { otoYol = null; son = null; if (dokunmatik) tabanca.style.opacity = 0; olc(); if (oran100 > .8) tamamla(); else if (dokunmatik && !kendi) parmak.hidden = false; } }
  if (parla > -.5) { parla += .014; ciz = true; if (parla > 1.4) parla = -1; }
  if (kirliIz && ++sayac % 8 === 0) { olc(); kirliIz = false; }
  const z = performance.now(), fark = z - (dongu.z || z); dongu.z = z;
  if (ciz && gl) { sahneCiz(); ciz = false; if (fark < 200) { yavas = yavas * .93 + fark * .07; if (yavas > 27 && kalite > .5) { kalite *= .8; yavas = 16; yerlestir(); } } }
  if (parca.length) buharCiz();
  requestAnimationFrame(dongu);
};
const calistir = () => { if (!donuyor && gorunur) { donuyor = true; requestAnimationFrame(dongu); } };
new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; calistir(); }).observe(bolum);
document.addEventListener('visibilitychange', calistir);
const izle = new ResizeObserver(yerlestir); for (const e of [bolum, baslik, panel]) izle.observe(e);

Promise.all([yukle('img/sahne.webp'), yukle('img/maske.png')]).then(g => {
  gorseller = g; gl = tuval.getContext('webgl', { antialias: false, alpha: false }); if (!gl) throw Error('WebGL yok');
  minikc.drawImage(g[1], 0, 0, 96, 50); const d = minikc.getImageData(0, 0, 96, 50).data; for (let i = 0; i < 4800; i++) if (d[i * 4] > 150) hucreler.push(i);
  minikc.clearRect(0, 0, 96, 50);
  glKur(); yerlestir(); sahneCiz(); tuval.classList.add('hazir'); bolum.classList.add('canli');
  tuval.addEventListener('webglcontextlost', e => e.preventDefault()); tuval.addEventListener('webglcontextrestored', glKur);
  // Ziyaretçi ne yapacağını görsün: kaputtan bir şerit kendiliğinden yıkanır.
  const yol = [[.50, .56], [.60, .505], [.69, .475]];
  if (azHareket) { let o = null; for (const p of yol) { if (o) for (let i = 0; i <= 40; i++) { vur(o[0] + (p[0] - o[0]) * i / 40, o[1] + (p[1] - o[1]) * i / 40); vur(o[0] + (p[0] - o[0]) * i / 40, o[1] + (p[1] - o[1]) * i / 40); } o = p; } }
  else setTimeout(() => { if (!oran100 && !otoYol) otoBasla(yol, .011); }, 500);
  calistir();
}).catch(e => { console.warn(e); document.querySelector('.yika-panel').hidden = true; });
}
