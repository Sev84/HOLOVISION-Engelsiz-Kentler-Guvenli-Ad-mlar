(() => {
  const views = [
    ['Sunum paftası', 'sunum-modeli', '2023 · INNOVA-TEAM · Yöntem sunumu, slayt 8 (Arduino UNO ve RFID modül yerleşimi)'],
    ['Üstten', 'ust', 'Şekil 6 · Ayakkabıya takılan modülün üst görünüşü'],
    ['Yandan', 'yan', 'Şekil 6 · Ayakkabı tabanı, Arduino UNO ve okuyucunun yandan görünüşü'],
    ['Perspektif', 'perspektif', 'Şekil 7 · Ayakkabı modülünün perspektif görünüşü (RGB renk sensörü ve Arduino Uno Kart)'],
    ['Levhada kullanım', 'levha', 'Şekil 7 · Zemindeki toplanma işareti ve okuyucunun çalışma detayı']
  ];
  const controls = document.querySelector('#shoe-views');
  for (const [label, file, caption] of views) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.id = 'view-' + file;
    b.setAttribute('aria-pressed', String(file === 'sunum-modeli'));
    b.onclick = () => {
      for (const item of controls.children) item.setAttribute('aria-pressed', String(item === b));
      const img = document.querySelector('#shoe-view');
      img.src = './' + file + '.webp';
      img.alt = caption;
      document.querySelector('#shoe-caption').textContent = caption;
    };
    controls.append(b);
  }

  const shoe = document.createElement('section');
  shoe.id = 'shoe';
  shoe.hidden = true;
  shoe.className = 'classroom';
  shoe.innerHTML = '<h2>Toplanma levhasını tanı (RFID ve Sesli Geri Bildirim)</h2><img src="./levha.webp" alt="Özgün çalışma detayında ayakkabı ve zemin levhası" style="width:min(100%,350px)"><p>2023 tasarımında ayakkabıdaki RFID okuyucu zemin levhasının etiketini tanıdığında kayıtlı alan bilgisinin seslendirilmesi öngörülür. İki örnek etiketten birini seçin.</p><div class="controls"><button type="button" id="shoe-try">Kayıtlı etiketi okut</button><button type="button" id="shoe-miss">Tanımsız etiketi okut</button></div><p id="shoe-status" role="status"></p>';

  const shoeLesson = document.createElement('details');
  shoeLesson.className = 'fold';
  shoeLesson.innerHTML = '<summary>Toplanma levhası ve Güvenli Adım masa başı etkinliği</summary><p>2023 tarihli INNOVA-TEAM tasarımında ayakkabıdaki RFID okuyucu, levhadaki etiketi tanıyınca sesli bilgi veriyordu. Bu masa başı etkinliğinde aynı fikri maket üzerinde inceleyin.</p><p>Maket üzerinde üç gözlem noktası seçin. Metre değerleri senaryo etiketidir; gerçek binalar için güvenli yaklaşma mesafesi belirlemez.</p><div class="live-row controls"></div><p role="status"></p>';
  const prompts = [
    '2 m senaryosu: Levhanın yerini makette göster. Üzerinde hangi yönlendirme işaretini görüyorsun?',
    '4 m senaryosu: Levha ile arandaki görüş çizgisini izle. Görüşü veya yürüyüşü kesen bir maket engeli var mı?',
    '6 m senaryosu: Kartın sesli bilgisini arkadaşına aktar. Toplanma alanını hangi resmî kaynaktan doğrularsın?'
  ];
  [2, 4, 6].forEach((distance, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = distance + ' m gözlem noktası';
    button.onclick = () => { shoeLesson.querySelector('[role=status]').textContent = prompts[index]; };
    shoeLesson.querySelector('.live-row').append(button);
  });
  shoe.append(shoeLesson);
  document.querySelector('.workspace-body').append(shoe);

  function signal(matched) {
    const msg = matched
      ? 'Yeşil ışık · Etiket eşleşti. Örnek sesli bilgi: Acil toplanma alanı levhası doğrulandı.'
      : 'Kırmızı ışık · Etiket tanınmadı. Kayıtlı toplanma alanı bilgisi bulunamadı.';
    document.querySelector('#shoe-status').textContent = msg;
    window.speechSynthesis?.cancel();
    if (matched && window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance(msg);
      u.lang = 'tr-TR';
      window.speechSynthesis.speak(u);
    }
  }
  document.querySelector('#shoe-try').onclick = () => signal(true);
  document.querySelector('#shoe-miss').onclick = () => signal(false);

  // Tab order in V32 index.html: geo, lesson, field, gis, model, shoe
  const tabs = [...document.querySelectorAll('#tabs button')];
  const keys = tabs.map(tab => tab.getAttribute('aria-controls'));
  const fragments = ['harita', 'egitim', 'kamera', 'saha', 'maket', 'ayakkabi'];
  let current, fitted = false;

  function select(index) {
    const safeIndex = (index >= 0 && index < keys.length) ? index : 0;
    const key = keys[safeIndex];
    if (current === key) return;
    if (current === 'field') window.dispatchEvent(new Event('radar-view-close'));

    window.speechSynthesis?.cancel();
    current = key;
    tabs.forEach((tab, i) => {
      const panel = document.getElementById(keys[i]);
      if (!panel) return;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.hidden = i !== safeIndex;
      tab.tabIndex = i === safeIndex ? 0 : -1;
      tab.setAttribute('aria-selected', String(i === safeIndex));
    });
    if (key === 'geo') {
      setTimeout(() => { map.invalidateSize(); if (!fitted) { frame(); fitted = true; } }, 40);
    }
    if (key === 'field') window.dispatchEvent(new Event('radar-view-open'));
  }

  function activate(index) {
    if (location.hash !== '#' + fragments[index]) history.pushState(null, '', '#' + fragments[index]);
    select(index);
  }

  function route() {
    const h = location.hash.slice(1);
    if (h === 'surumler') {
      const vf = document.getElementById('versions-fold');
      if (vf) { vf.open = true; vf.scrollIntoView({ block: 'start' }); }
      select(0);
      return;
    }
    const idx = fragments.indexOf(h);
    select(idx >= 0 ? idx : 0);
  }

  tabs.forEach((tab, i) => {
    tab.onclick = () => activate(i);
    tab.onkeydown = e => {
      const pos = { ArrowLeft: (i + tabs.length - 1) % tabs.length, ArrowRight: (i + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
      if (pos !== undefined) {
        e.preventDefault();
        let next = pos;
        while (tabs[next].hidden) next = (next + (e.key === 'ArrowLeft' ? -1 : 1) + tabs.length) % tabs.length;
        activate(next);
        tabs[next].focus();
      }
    };
  });

  // Connect in-page #ayakkabi link inside #model
  const tryShoeLink = document.querySelector('#model a[href="#ayakkabi"]');
  if (tryShoeLink) {
    tryShoeLink.onclick = e => {
      e.preventDefault();
      const shoeIdx = keys.indexOf('shoe');
      if (shoeIdx >= 0) { activate(shoeIdx); document.getElementById('shoe')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    };
  }

  // Native #gis section interactive wiring (replaces broken iframe)
  const gisOpenMap = document.getElementById('gis-open-map');
  if (gisOpenMap) {
    gisOpenMap.onclick = () => {
      activate(0);
      tabs[0].focus();
      document.getElementById('map')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    };
  }
  for (const [id, file] of [['gis-points-url', 'kayasehir-yerleri.geojson'], ['gis-terrain-url', 'yukselti.geojson']]) {
    const codeEl = document.getElementById(id);
    if (codeEl) {
      try { codeEl.textContent = new URL(file, location.href).href; } catch { codeEl.textContent = './' + file; }
    }
  }
  const gisQuery = document.getElementById('gis-query'),
        gisStatus = document.getElementById('gis-status'),
        gisList = document.getElementById('gis-list');
  if (gisQuery) {
    gisQuery.onclick = async () => {
      gisQuery.disabled = true;
      gisList.replaceChildren();
      gisStatus.textContent = 'Copernicus Sentinel-2 L2A kataloğu sorgulanıyor…';
      try {
        const u = new URL('https://stac.dataspace.copernicus.eu/v1/collections/sentinel-2-l2a/items');
        u.search = new URLSearchParams({ bbox: '28.758,41.104,28.785,41.119', sortby: '-datetime', limit: '5' });
        const r = await fetch(u, { signal: AbortSignal.timeout(16000) });
        if (!r.ok) throw Error();
        const data = await r.json();
        for (const f of data.features) {
          const li = document.createElement('li');
          const dt = new Date(f.properties.datetime);
          const v = f.properties['eo:cloud_cover'];
          li.textContent = dt.toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' }) + ' (TSİ) · Sahne bulut oranı ' + (typeof v === 'number' ? '%' + v.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) : 'bilgisi yok');
          const link = document.createElement('a');
          link.href = 'https://stac.dataspace.copernicus.eu/v1/collections/sentinel-2-l2a/items/' + encodeURIComponent(f.id);
          link.target = '_blank';
          link.rel = 'noopener';
          link.textContent = 'STAC katalog kaydı ↗';
          li.append(' · ', link);
          gisList.append(li);
        }
        gisStatus.textContent = data.features.length + ' güncel Sentinel-2 uydu çekim kaydı listelendi.';
      } catch {
        gisStatus.textContent = 'Canlı uydu kataloğuna şu an erişilemedi. Copernicus Browser bağlantısından Kayaşehir sahnesini doğrudan açabilirsiniz.';
      } finally {
        gisQuery.disabled = false;
      }
    };
  }

  window.addEventListener('hashchange', route);
  route();
})();

const course = import('./ders.js');
import('./cevre.js');
import('./fotograf.js');
import('./yardim.js');
document.querySelector('.hero .school')?.remove();
document.querySelector('#versions ul')?.insertAdjacentHTML('afterbegin', '<li><strong>V14 · Bölüm yardımı ve mobil sekmeler</strong><p><a href="../risk-radarlari-v14/">Siteyi aç</a></p></li>');
import('./ilce.js');
import('./canli.js');

// Sesli zemin tactile 4-surface module inside #lesson
;(() => {
  const panel = document.createElement('div');
  panel.id = 'sesli-zemin';
  panel.innerHTML = `<h2>Sesli zemin</h2><p>Bir yüzeye dokun. Parmağını kaldırmadan diğerine kaydır ve değişen sesi dinle.</p>
<div class="zemin-yuzeyler" aria-label="Dört sesli yüzey">
<button type="button" class="zemin-tusu" style="--c:#68cf9d" data-file="iz-park.mp3"><span aria-hidden="true">◆</span>Park alanı</button>
<button type="button" class="zemin-tusu" style="--c:#79bdf2" data-file="iz-durak.mp3"><span aria-hidden="true">●</span>Otobüs durağı</button>
<button type="button" class="zemin-tusu" style="--c:#ffdb70" data-file="sosyal-alan.mp3"><span aria-hidden="true">▲</span>Sosyal alan</button>
<button type="button" class="zemin-tusu" style="--c:#ff8d89" data-file="iz-hastane.mp3"><span aria-hidden="true">✚</span>Hastane</button></div>
<div class="row"><output data-durum aria-live="polite">Bir yüzey seçin.</output><button type="button" class="switch" data-ses aria-pressed="true">Ses açık</button></div>
<details><summary>Ayakkabıyla fiziksel zeminde kullanım</summary><p>Dört yüzeyli bir temas düzeneği bilgisayara USB klavye olarak bağlanabiliyorsa girişlerini park için 1, durak için 2, sosyal alan için 3 ve hastane için 4 olarak eşleyin. Bu sayfa açıkken ayakkabıyla dokunulan levhanın gönderdiği tuş ilgili kaydı çalar.</p><p class="muted">Ekranda parmakla kullanırken ek donanım gerekmez. Renkler proje posterindeki yer türlerini gösterir.</p></details>`;
  document.querySelector('#lesson').append(panel);
  const css = document.createElement('style');
  css.textContent = '#sesli-zemin{margin-bottom:1rem}#sesli-zemin .zemin-yuzeyler{display:grid;grid-template-columns:1fr 1fr;gap:.55rem;touch-action:none;user-select:none}#sesli-zemin .zemin-tusu{display:flex;align-items:center;gap:.55rem;min-height:60px;border-inline-start:6px solid var(--c);font:inherit;font-weight:650}#sesli-zemin .zemin-tusu span{color:var(--c)}#sesli-zemin .zemin-tusu.active{outline:2px solid var(--c);outline-offset:-4px}#sesli-zemin .row{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin:.75rem 0}';
  document.head.append(css);

  const grid = panel.querySelector('.zemin-yuzeyler'), tiles = [...grid.children], statusBox = panel.querySelector('[data-durum]'), toggle = panel.querySelector('[data-ses]');
  const tracks = tiles.map(tile => { const a = new Audio('./' + tile.dataset.file); a.preload = 'auto'; return a; });
  let sound = true, pointer = null, last = null, playing = null, seq = 0;
  function stop() { seq++; if (playing) { playing.pause(); playing = null; } window.speechSynthesis?.cancel(); }
  function activateTile(tile) {
    if (!tile) return;
    stop();
    tiles.forEach(b => b.classList.toggle('active', b === tile));
    const name = tile.lastChild.textContent.trim();
    statusBox.textContent = name;
    if (!sound) return;
    const audio = tracks[tiles.indexOf(tile)], token = seq;
    playing = audio;
    audio.currentTime = 0;
    audio.play().catch(() => {
      if (seq !== token) return;
      if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(name); u.lang = 'tr-TR'; window.speechSynthesis.speak(u); }
      else statusBox.textContent = name + ' · Ses açılamadı.';
    });
  }
  function hit(e) { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.zemin-tusu'); if (el !== last) { last = el; activateTile(el); } }
  grid.onpointerdown = e => { if (pointer !== null || e.button !== 0) return; pointer = e.pointerId; grid.setPointerCapture(pointer); hit(e); };
  grid.onpointermove = e => { if (e.pointerId === pointer) hit(e); };
  function release(e) { if (e.pointerId === pointer) { pointer = null; last = null; } }
  grid.onpointerup = grid.onpointercancel = grid.onlostpointercapture = release;
  grid.onclick = e => { if (e.detail === 0) activateTile(e.target.closest('.zemin-tusu')); };
  document.addEventListener('keydown', e => {
    if (document.querySelector('#lesson').hidden || e.target.closest('input,textarea,select,[contenteditable=true]') || e.repeat || e.altKey || e.metaKey || e.ctrlKey) return;
    const n = ['1', '2', '3', '4'].indexOf(e.key);
    if (n >= 0) { e.preventDefault(); activateTile(tiles[n]); }
  });
  toggle.onclick = () => { sound = !sound; stop(); toggle.textContent = sound ? 'Ses açık' : 'Ses kapalı'; toggle.setAttribute('aria-pressed', String(sound)); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); last = null; pointer = null; } });
  new MutationObserver(() => { if (panel.closest('#lesson')?.hidden) { stop(); pointer = null; last = null; } }).observe(document.querySelector('#lesson'), { attributes: true, attributeFilter: ['hidden'] });
})();

// Masthead intro video, clear single primary CTA + secondary voice CTA, and in-page V32 shoe/3D model corner
;(() => {
  const hero = document.querySelector('.hero');
  const player = document.createElement('section');
  player.id = 'rr-film';
  player.setAttribute('aria-labelledby', 'rr-film-title');
  player.innerHTML = `<div class="film-head"><h2 id="rr-film-title">Nasıl kullanılır? (00:38)</h2><button type="button" id="film-sound-toggle" aria-pressed="false">🔇 Sesi aç</button></div>
    <video autoplay muted playsinline controls preload="metadata" poster="./film-kapak.jpg" aria-label="Uygulamanın üç adımda kullanım videosu" src="./kullanim.mp4"><track kind="captions" src="./anlatim-tr.vtt" srclang="tr" label="Türkçe" default></video>
    <nav aria-label="Videonun bölümleri"><button type="button" data-time="0">01 · Gerçek görüntü</button><button type="button" data-time="13.1">02 · Simülasyon</button><button type="button" data-time="24.35">03 · Doğrulama</button></nav>
    <div class="film-foot"><p>Gerçek fotoğrafta bir öğe seç.</p><button type="button" class="rr-guide-launch">Göreve geç →</button></div>`;
  const group = document.createElement('div');
  group.className = 'rr-masthead';
  hero.before(group);
  group.append(player, hero);

  const video = player.querySelector('video');
  const soundBtn = player.querySelector('#film-sound-toggle');
  const launch = player.querySelector('.rr-guide-launch');
  const chapters = [...player.querySelectorAll('[data-time]')];
  const captions = ['1. Adım: Gerçek fotoğrafta cephe veya açık zemini seç.', '2. Adım: 1,5H modelinde mesafeyi değiştir.', '3. Adım: Harita kaydını incele ve AFAD resmî kaynağını doğrula.'];

  function syncChapter() {
    const i = video.currentTime >= 24.35 ? 2 : video.currentTime >= 13.1 ? 1 : 0;
    chapters.forEach((button, index) => button.setAttribute('aria-pressed', String(i === index)));
    player.querySelector('.film-foot p').textContent = captions[i];
  }
  function syncSoundBtn() {
    const unmuted = !video.muted && !video.paused && !video.ended;
    soundBtn.setAttribute('aria-pressed', String(unmuted));
    soundBtn.textContent = unmuted ? '🔊 Ses açık' : '🔇 Sesi aç';
  }
  chapters.forEach(button => button.onclick = () => {
    video.currentTime = Number(button.dataset.time);
    syncChapter();
    video.play().catch(() => {});
  });
  soundBtn.onclick = () => {
    if (!video.muted && !video.paused) {
      video.muted = true;
      try { localStorage.setItem('rr-intro-silent', '1'); } catch {}
    } else {
      if (video.ended) video.currentTime = 0;
      video.muted = false;
      try { localStorage.setItem('rr-intro-silent', '0'); } catch {}
      video.play().catch(() => {});
    }
    syncSoundBtn();
  };
  for (const ev of ['volumechange', 'play', 'pause', 'ended']) video.addEventListener(ev, syncSoundBtn);
  video.addEventListener('timeupdate', syncChapter);
  syncChapter();
  video.muted = true;
  video.play().catch(() => {});
  syncSoundBtn();

  const openLesson = async () => {
    video.pause();
    const mod = await course;
    mod.startLesson();
    document.getElementById('afet-dersi')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  launch.onclick = openLesson;

  // Remove old legacy iframe inside #lesson
  document.querySelector('#lesson iframe')?.remove();

  // Wrap #sesli-zemin in collapsible extra activity fold inside #lesson
  const tiles = document.querySelector('#sesli-zemin');
  if (tiles) {
    const fold = document.createElement('details');
    fold.className = 'fold';
    fold.innerHTML = '<summary>Ek etkinlik · Dört yüzeyli sesli zemini dene</summary>';
    tiles.before(fold);
    fold.append(tiles);
  }

  // Hero unified action bar: 1 unmistakable primary button + 1 clear voice button
  const actions = document.createElement('div');
  actions.className = 'hero-actions';

  const primaryStart = document.createElement('button');
  primaryStart.type = 'button';
  primaryStart.id = 'hero-start-lesson';
  primaryStart.textContent = '★ 1. Adımdan Başla · Öğrenci Afet Görevi';
  primaryStart.onclick = openLesson;

  const speak = document.createElement('button');
  speak.type = 'button';
  speak.id = 'tour-start';
  speak.textContent = '🔊 Sesli yönergeyle başla';
  speak.onclick = async () => {
    await openLesson();
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance('Birinci adım. Gerçek fotoğrafta bina cephesini veya açık zemini seçin. İkinci adımda bir buçuk H simülasyonunda mesafeyi değiştirin. Üçüncü adımda resmî toplanma alanını doğrulayıp isimli sertifikanızı indirin.');
      u.lang = 'tr-TR';
      window.speechSynthesis.speak(u);
    }
  };

  actions.append(primaryStart, speak);
  hero.append(actions);

  // In-page V32 Shoe & 3D Model showcase (ZERO ../risk-radarlari-v29/ escape links!)
  const archive = document.createElement('details');
  archive.id = 'model-kosesi';
  archive.className = 'fold';
  archive.innerHTML = `<summary>İnovatif ayakkabı modelimiz ve 3B eğitim maketi (Aynı sayfada incele)</summary>
  <div>
    <img loading="lazy" src="./perspektif.webp" alt="Özgün ayakkabı modülünün düzeltilmiş Arduino Uno Kart ve RGB sensör perspektif çizimi">
    <p>2023 INNOVA-TEAM tasarımımızda ayakkabıya entegre RFID okuyucu, RGB renk sensörü ve Arduino Uno tabanlı ses modülünün zemin levhasını tanıyıp görme engelli bireylere sesli yönlendirme vermesini geliştirdik.</p>
    <div class="controls">
      <button type="button" id="inpage-open-drawings">Özgün çizimleri incele →</button>
      <button type="button" id="inpage-open-rfid">RFID levha eşleşmesini dene →</button>
      <button type="button" id="inpage-open-3d">3B eğitim maketini döndür →</button>
    </div>
  </div>`;
  const footerEl = document.querySelector('.v32-footer');
  if (footerEl) footerEl.before(archive);
  else document.querySelector('main').append(archive);

  archive.querySelector('#inpage-open-drawings').onclick = () => {
    const btn = document.getElementById('model-button');
    btn?.click();
    document.getElementById('model')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  archive.querySelector('#inpage-open-rfid').onclick = () => {
    const btn = document.getElementById('shoe-button');
    btn?.click();
    document.getElementById('shoe')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  archive.querySelector('#inpage-open-3d').onclick = () => {
    archive.open = true;
    const s21 = document.getElementById('sahne-21');
    if (s21) { s21.open = true; s21.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  };

  // Sort footer #versions list cleanly in chronological V31 -> V01 order once modules load
  setTimeout(() => {
    const ul = document.querySelector('#versions ul');
    if (!ul) return;
    if (!ul.textContent.includes('V32 ·')) {
      ul.insertAdjacentHTML('afterbegin', '<li><strong>V32 · Saha ve CBS onarımı, 40 dk ders akışı ve isimli sertifika</strong><p><a target="_blank" rel="noopener" href="../risk-radarlari-v32/">Siteyi aç</a></p></li>');
    }
    if (!ul.textContent.includes('V31 ·')) {
      ul.insertAdjacentHTML('afterbegin', '<li><strong>V31 · Sesli rehber, harita ve Afet Bilinci Rozeti</strong><p><a target="_blank" rel="noopener" href="../risk-radarlari-v31/">Siteyi aç</a></p></li>');
    }
    const items = [...ul.children];
    items.sort((a, b) => {
      const na = Number((a.textContent.match(/V(\d+)/) || [0, 0])[1]);
      const nb = Number((b.textContent.match(/V(\d+)/) || [0, 0])[1]);
      return nb - na;
    });
    ul.replaceChildren(...items);
  }, 600);
})();

import('./katilim.js');
