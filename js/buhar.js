/* Yeşil Dünya fotoğrafındaki buhar.
   buhar-zemin.webp: fotoğrafın buhar çıkarılmış parçası.
   buhar.webp: R yükselen buhar, G tabancadan çıkan püskürtme, B buharın görünebileceği alan
   (aracın önüne taşmasın). Gölgelendirici bu maskeleri akıtıp zeminin üstüne çizer.
   WebGL yoksa ya da hareket azaltılmışsa fotoğrafın kendisi görünür. */
{
const t = document.getElementById('buhar3');
const kur = async () => {
  const yukle = a => new Promise((o, h) => { const i = new Image(); i.onload = () => o(i); i.onerror = h; i.src = a; });
  const [zemin, maske] = await Promise.all([yukle('img/buhar-zemin.webp'), yukle('img/buhar.webp')]);
  const gl = t.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return;
  t.width = 512; t.height = 704; gl.viewport(0, 0, 512, 704);
  const FS = `precision highp float;varying vec2 u;uniform sampler2D z,m,g;uniform float t;
float n(vec2 p){return texture2D(g,p).r;}
void main(){
 vec3 c=texture2D(z,u).rgb,k=texture2D(m,u).rgb;float a=0.;
 for(int i=0;i<2;i++){float ii=float(i),f=fract(t*.17+ii*.5),w=1.-abs(2.*f-1.);
  vec2 s=u*vec2(.55,.75)+vec2(ii*.37,t*.035);vec2 d=vec2(n(s),n(s+.43))-.5;
  vec2 p=u+vec2(-.05,.15)*(f-.35)+d*(.05+.2*f);
  a+=w*texture2D(m,p).r*(1.12-.45*f);}
 float ince=n(u*vec2(1.1,1.5)+vec2(-t*.02,t*.075));
 a=clamp(a*(.82+.85*ince),0.,1.)*k.b;
 vec2 e=normalize(vec2(175.,135.)),q=(u*vec2(512.,704.)-vec2(216.,479.));float x=dot(q,e),y=dot(q,vec2(-e.y,e.x));
 float akis=n(vec2(x*.0035-t*1.15,y*.011+.2))*.6+n(vec2(x*.008-t*1.9,y*.02))*.5;
 float j=k.g*(.5+.95*akis);
 vec2 h=u*vec2(512.,704.)-vec2(388.,612.);float r=length(h*vec2(1.,1.25)),sis=smoothstep(88.,0.,r+70.*(n(u*1.5+vec2(-t*.12,t*.16))-.5))*.62;
 a=1.-(1.-a)*(1.-clamp(j,0.,1.))*(1.-sis);
 gl_FragColor=vec4(mix(c,vec3(.965,.985,1.),clamp(a,0.,1.)),1.);}`;
  const s = (tur, k) => { const x = gl.createShader(tur); gl.shaderSource(x, k); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, s(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}')); gl.attachShader(p, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  // Döşenebilir gürültü dokusu: dört katlı, 256x256
  const B = 256, v = new Float32Array(B * B); let top = 0;
  for (let o = 4, g = 1; o <= 64; o *= 2, g *= .55) { const r = Float32Array.from({ length: o * o }, Math.random); top += g; for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const X = x / B * o, Y = y / B * o, i = X | 0, j = Y | 0, y2 = (a => a * a * (3 - 2 * a)), fx = y2(X - i), fy = y2(Y - j), al = (a, b) => r[(b % o) * o + a % o]; v[y * B + x] += g * ((al(i, j) * (1 - fx) + al(i + 1, j) * fx) * (1 - fy) + (al(i, j + 1) * (1 - fx) + al(i + 1, j + 1) * fx) * fy); } }
  const nd = new Uint8Array(B * B); for (let i = 0; i < v.length; i++) nd[i] = Math.max(0, Math.min(255, ((v[i] / top - .5) * 1.9 + .5) * 255));
  const doku = (n, ad, f) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); f(); const s = ad === 'g' ? gl.REPEAT : gl.CLAMP_TO_EDGE; for (const [a, b] of [[gl.TEXTURE_WRAP_S, s], [gl.TEXTURE_WRAP_T, s], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.uniform1i(gl.getUniformLocation(p, ad), n); };
  doku(0, 'z', () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, zemin));
  doku(1, 'm', () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, maske));
  doku(2, 'g', () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, B, B, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, nd));
  const zaman = gl.getUniformLocation(p, 't'); let gor = false, don = false, son = 0;
  const ciz = z => { if (!gor || document.hidden) { don = false; return; } if (z - son > 30) { son = z; gl.uniform1f(zaman, (z / 1000) % 2000); gl.drawArrays(gl.TRIANGLES, 0, 3); t.classList.add('hazir'); } requestAnimationFrame(ciz); };
  const calis = () => { if (gor && !don) { don = true; requestAnimationFrame(ciz); } };
  t.addEventListener('webglcontextlost', () => { gor = false; t.classList.remove('hazir'); });
  new IntersectionObserver(([g]) => { gor = g.isIntersecting; calis(); }).observe(t); document.addEventListener('visibilitychange', calis);
};
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) new IntersectionObserver((g, o) => { if (g[0].isIntersecting) { o.disconnect(); kur().catch(e => console.warn(e)); } }, { rootMargin: '500px' }).observe(t);
}
