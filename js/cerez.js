/* Çerezler ve onay.
   Zorunlu: "dil" (seçilen dil) ve "izin" (bu tercih). İkisi de kişisel veri taşımaz.
   İstatistik: şu an sitede hiçbir ölçüm aracı YOK. Eklenince kodu buraya yazın;
   yalnızca ziyaretçi izin verdiyse çalışır:

     Cerez.izinle('istatistik', () => { ...ölçüm kodunu yükle... });
*/
const Cerez = (() => {
  const oku = a => { const m = document.cookie.match('(?:^|; )' + a + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : null; };
  const yaz = (a, d, gun) => { document.cookie = `${a}=${encodeURIComponent(d)}; max-age=${gun * 86400}; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`; };
  const bekleyen = []; let M, kutu, onceki;
  const izinli = t => (oku('izin') || '').split('.').includes(t);
  const calistir = () => { for (const b of bekleyen) if (!b.oldu && izinli(b.t)) { b.oldu = true; b.f(); } };
  const kaydet = ist => { const geri = izinli('istatistik') && !ist; yaz('izin', ist ? 'zorunlu.istatistik' : 'zorunlu', 180); kapat(); if (geri) return location.reload(); calistir(); };
  const kapat = () => { kutu.classList.remove('on'); setTimeout(() => { kutu.hidden = true; kutu.classList.remove('ayar'); }, 250); onceki?.focus?.(); onceki = null; };
  const ac = ayar => { kutu.hidden = false; kutu.classList.toggle('ayar', !!ayar); kutu.querySelector('#c_ist').checked = izinli('istatistik'); requestAnimationFrame(() => kutu.classList.add('on')); if (ayar) kutu.querySelector('h2').focus(); };
  const cevir = m => { M = m; if (kutu) for (const e of kutu.querySelectorAll('[data-c]')) e.textContent = M[e.dataset.c]; };
  const kur = m => {
    kutu = document.createElement('section'); kutu.id = 'cerez'; kutu.hidden = true; kutu.setAttribute('aria-labelledby', 'c_baslik');
    kutu.innerHTML = `<h2 id="c_baslik" tabindex="-1" data-c="cb"></h2><p><span data-c="cm"></span> <a href="yasal.html#cerezler" data-c="cd"></a></p>
      <div class="c-ayar"><label><input type="checkbox" checked disabled><span><b data-c="c1"></b><span data-c="c1a"></span></span></label><label><input type="checkbox" id="c_ist"><span><b data-c="c2"></b><span data-c="c2a"></span></span></label></div>
      <div class="c-dugme"><button type="button" class="btn c-esit" data-y="1" data-c="ch"></button><button type="button" class="btn c-esit" data-y="0" data-c="cr"></button><button type="button" class="btn c-kaydet" data-y="k" data-c="ck"></button><button type="button" class="c-link" data-y="a" data-c="ca"></button></div>`;
    document.body.append(kutu); cevir(m);
    kutu.addEventListener('click', e => { const y = e.target.dataset?.y; if (y === '1') kaydet(true); if (y === '0') kaydet(false); if (y === 'k') kaydet(kutu.querySelector('#c_ist').checked); if (y === 'a') ac(true); });
    for (const b of document.querySelectorAll('[data-cerez]')) b.addEventListener('click', () => { onceki = b; ac(true); });
    calistir(); if (oku('izin')) return;
    // İzin verilene kadar hiçbir şey ölçülmediği için çubuk ziyaretçiyi ilk
    // ekranda bölmüyor; sahneden aşağı inince soruyor.
    const sahne = document.getElementById('yika'); if (!sahne) return ac();
    const bak = () => { if (scrollY > innerHeight * .55) { removeEventListener('scroll', bak); if (!oku('izin')) ac(); } }; addEventListener('scroll', bak, { passive: true }); bak();
  };
  return { oku, yaz, izinle: (t, f) => { bekleyen.push({ t, f }); calistir(); }, kur, cevir };
})();
