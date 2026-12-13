export function groundRadar(map, panel, onPilotFocus) {
  const places = [
    ['Park alanı', '#39cc97', './iz-park.mp3'],
    ['Otobüs durağı', '#55aeff', './iz-durak.mp3'],
    ['Sosyal alan', '#ffe26c', './sosyal-alan.mp3'],
    ['Hastane', '#fa6969', './iz-hastane.mp3']
  ];
  const colors = ['#f35a61', '#ff9b48', '#f1d55b', '#73ce98'];
  const names = ['Kırmızı', 'Turuncu', 'Sarı', 'Yeşil'];
  const traces = L.layerGroup().addTo(map), marks = L.layerGroup().addTo(map);
  let outline = [], anchor, west, levels = 4, point = null, strokes = [], audio = null, selected = null, mode = 'mesafe', buildings = [];

  panel.id = 'zemin';
  panel.innerHTML = `
<h2>Risk radarları · Aile buluşma oyunu</h2>
<p>Kişi işaretini kaydırın. Bina çevresindeki her yay geçişinde riskmetrenin rengini, mesafeyi ve ayakkabının sesli geri bildirimini izleyin.</p>
<div class="controls">
  <button type="button" data-mode="iz" aria-pressed="false">Renkli izler</button>
  <button type="button" data-mode="mesafe" aria-pressed="true">Binaya yaklaşma (1,5H)</button>
  <button type="button" id="ground-audio" aria-pressed="true">Ses açık</button>
</div>
<div id="ground-palette" class="controls" hidden></div>
<div id="ground-distance">
  <label>Örnek bina <select id="ground-building"></select></label>
  <label>Kişiyi binadan aile noktasına taşı <input type="range" id="ground-range" min="0" max="35" step="0.5" value="5"></label>
  <div class="scope-callout" role="note">
    <strong>Bilimsel Kapsam ve Sınırlılık Notu (1,5H Eğitim Modeli)</strong>
    Şeritler bina dış çizgisinden ölçülür; referans eğitim sınırı tahmini yüksekliğin 1,5 katıdır (H ≈ kat sayısı × 3 m; yaylar 0,5H, H, 1,5H ve 2H). Bina yapım yılı, zemin sınıfı ve taşıyıcı mühendislik dayanımı bu katmandan belirlenemez; gerçek toplanma alanları yalnızca e-Devlet / AFAD resmî kayıtlarından doğrulanır.
  </div>
</div>
<div id="radar-meter" style="border-inline-start:8px solid #8898aa;padding:.6rem;font-weight:bold">Riskmetre · Eğitim</div>
<p id="ground-label" role="status"></p>
<small>İzler ve sesler masa başı eğitim yerleşimidir. Haritaya dokunarak başka bir deneme noktası seçebilirsiniz.</small>
<details><summary>Proje posterindeki özgün renk–ses eskizi</summary><img src="./zemin-eskizi.webp" alt="El çiziminde kırmızı hastane, sarı sosyal alan, mavi durak ve yeşil park için ayrı sesler gösteriliyor" style="max-width:100%;height:auto"></details>`;

  const find = id => panel.querySelector('#' + id);
  const label = find('ground-label'), slider = find('ground-range'), select = find('ground-building'), sound = find('ground-audio');

  function stop() { audio?.pause(); window.speechSynthesis?.cancel(); }
  function say(text, file) {
    stop();
    if (sound.getAttribute('aria-pressed') !== 'true') return;
    const speak = () => {
      if (window.speechSynthesis) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'tr-TR';
        window.speechSynthesis.speak(u);
      }
    };
    if (file) { audio = new Audio(file.startsWith('./') ? file : '../' + file); audio.play().catch(speak); }
    else speak();
  }

  sound.onclick = () => {
    stop();
    const on = sound.getAttribute('aria-pressed') !== 'true';
    sound.setAttribute('aria-pressed', String(on));
    sound.textContent = on ? 'Ses açık' : 'Ses kapalı';
  };

  let walkTimer, walkStep = -1;
  function endWalk() { clearInterval(walkTimer); walkStep = -1; walk.textContent = 'İzler üzerinde yürü · benzetim'; }
  function trace(i) { const [name, , file] = places[i]; label.textContent = 'Örnek zemin izi · ' + name; say(name, file); }

  places.forEach(([name, color], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = ['◆ ', '● ', '▲ ', '✚ '][i] + name;
    b.style.borderBottom = '5px solid ' + color;
    b.onclick = () => { endWalk(); trace(i); };
    find('ground-palette').append(b);
  });

  const walk = document.createElement('button');
  walk.type = 'button';
  walk.textContent = 'İzler üzerinde yürü · benzetim';
  find('ground-palette').append(walk);

  walk.onclick = async () => {
    if (walkStep >= 0) { endWalk(); stop(); return; }
    await ready;
    if (!selected) choose();
    if (!selected) return;
    walkStep = 0;
    walk.textContent = 'Yürüyüşü durdur';
    const [wx, wy] = xy(west);
    let last = -1;
    function move() {
      const t = walkStep / 10;
      const nearest = Math.round(t);
      marks.clearLayers();
      L.circleMarker(ll(wx - 14, wy + (t - 1.5) * 11), { radius: 6, color: '#101820', fillColor: 'white', fillOpacity: 1, interactive: false }).addTo(marks);
      if (Math.abs(t - nearest) < 0.11 && nearest !== last) { last = nearest; trace(nearest); }
      if (++walkStep > 30) endWalk();
    }
    move();
    walkTimer = setInterval(move, 280);
  };

  function ll(x, y) { return L.latLng(anchor.lat + y / 111195, anchor.lng + x / (111195 * Math.cos(anchor.lat * Math.PI / 180))); }
  function xy(p) { return [(p.lng - anchor.lng) * 111195 * Math.cos(anchor.lat * Math.PI / 180), (p.lat - anchor.lat) * 111195]; }
  function distance(p) {
    const [x, y] = xy(p);
    let closest = Infinity, inside = false;
    for (let i = 1; i < outline.length; i++) {
      const [a, b] = xy(outline[i - 1]), [c, d] = xy(outline[i]);
      const dx = c - a, dy = d - b;
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
      closest = Math.min(closest, Math.hypot(x - a - t * dx, y - b - t * dy));
      if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside;
    }
    return inside ? 0 : closest;
  }

  let previousBand = null, family = null;
  const meter = find('radar-meter');

  function setPoint(p, voice) {
    point = p;
    marks.clearLayers();
    const d = distance(p), h = levels * 3, limit = h * 1.5, band = Math.min(3, Math.floor((d + 0.00001) / (h / 2)));
    const gap = Math.abs(d - limit), toFamily = p.distanceTo(family), fmt = n => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
    const position = gap < 0.05 ? 'Örnek sınırdasınız.' : d < limit ? 'Örnek sınırın içindesiniz. Sınıra ' + fmt(gap) + ' metre.' : 'Örnek sınırın ' + fmt(gap) + ' metre dışındasınız.';
    const msg = names[band] + ' yay. ' + position + ' Aile buluşma noktasına kuş uçuşu ' + fmt(toFamily) + ' metre.';
    L.circleMarker(p, { radius: 7, weight: 3, color: '#141821', fillColor: colors[band], fillOpacity: 1, interactive: false }).addTo(marks);
    meter.style.borderColor = colors[band];
    meter.textContent = names[band] + ' · ' + (toFamily < 1 ? 'Örnek aile noktasına ulaştınız' : 'Bina kenarı ' + fmt(d) + ' m');
    label.textContent = msg + ' ' + levels + ' kat × 3 m = ' + h + ' m tahmini yükseklik. Örnek 1,5H sınırı ' + fmt(limit) + ' m.';
    if (voice && (previousBand !== band || toFamily < 1)) say(msg);
    previousBand = band;
  }

  function scale() {
    if (!strokes.length) return;
    const c = map.latLngToContainerPoint(anchor), mpp = anchor.distanceTo(map.containerPointToLatLng(c.add([1, 0])));
    strokes.forEach(([line, meters]) => line.setStyle({ weight: 2 * meters / mpp }));
  }

  function render() {
    endWalk();
    traces.clearLayers();
    marks.clearLayers();
    strokes = [];
    if (!selected) return;
    if (mode === 'iz') {
      const [wx, wy] = xy(west);
      places.forEach(([name, color], i) => {
        const x = wx - 14, y = wy + (i - 1.5) * 11;
        const line = L.polyline([ll(x - 6, y), ll(x + 6, y)], { color, weight: 10, opacity: 1, bubblingMouseEvents: false }).addTo(traces);
        line.bindTooltip(['◆ ', '● ', '▲ ', '✚ '][i] + name, { direction: 'right' });
        line.on('click', () => { endWalk(); trace(i); });
      });
      label.textContent = 'Kayaşehir pilot alanı · Posterdeki renk–ses eşleşmeleri için dört örnek izden birini seçin.';
    } else {
      for (let i = 3; i >= 0; i--) {
        const line = L.polygon(outline, { color: colors[i], opacity: .93, fill: false, interactive: false, lineJoin: 'round' }).addTo(traces);
        strokes.push([line, levels * 3 * (i + 1) / 2]);
      }
      L.polygon(outline, { color: '#263447', weight: 1, fillColor: '#34465a', fillOpacity: 1, interactive: false }).addTo(traces);
      scale();
      const [x, y] = xy(west);
      family = ll(x - Number(slider.max), y);
      L.circleMarker(family, { radius: 8, color: '#142230', fillColor: '#59beff', fillOpacity: 1 })
        .bindTooltip('Aile buluşma noktası · oyun', { permanent: true, direction: 'top' }).addTo(traces);
      setPoint(ll(x - Number(slider.value), y), false);
    }
  }

  map.on('zoomend', scale);

  function setBuilding(coords, level, name, source, isPilot = false) {
    if (!coords.length || !Number.isFinite(level) || level <= 0) return false;
    selected = { name, source, isPilot };
    levels = level;
    outline = coords.map(p => L.latLng(p));
    if (!outline[0].equals(outline.at(-1))) outline.push(outline[0]);
    anchor = L.latLngBounds(outline).getCenter();
    west = outline.reduce((a, b) => a.lng < b.lng ? a : b);
    slider.max = Math.ceil(level * 7.5);
    slider.value = Math.min(5, Number(slider.max));
    map.invalidateSize();
    render();
    const bounds = L.latLngBounds(outline);
    for (const [x, y] of [[-Math.max(45, level * 8), -Math.max(45, level * 6)], [45, Math.max(45, level * 6)]]) {
      const w = xy(west);
      bounds.extend(ll(w[0] + x, w[1] + y));
    }
    map.fitBounds(bounds, { maxZoom: 19, padding: [14, 14] });
    scale();
    if (isPilot && typeof onPilotFocus === 'function') {
      onPilotFocus(mode === 'iz' ? 'Başakşehir · Kayaşehir Pilot Alanı (Örnek Zemin İzleri)' : 'Başakşehir · Kayaşehir Pilot Alanı (' + (name || 'Örnek Bina') + ')');
    }
    return true;
  }

  function switchMode(v) {
    mode = v;
    meter.hidden = v !== 'mesafe';
    panel.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === v)));
    find('ground-distance').hidden = v !== 'mesafe';
    find('ground-palette').hidden = v !== 'iz';
    stop();
    map.invalidateSize();
    render();
    if (selected?.isPilot && typeof onPilotFocus === 'function') {
      onPilotFocus(v === 'iz' ? 'Başakşehir · Kayaşehir Pilot Alanı (Örnek Zemin İzleri)' : 'Başakşehir · Kayaşehir Pilot Alanı');
    }
  }

  panel.querySelectorAll('[data-mode]').forEach(b => b.onclick = async () => {
    await ready;
    if (!selected) choose();
    switchMode(b.dataset.mode);
    if (b.dataset.mode === 'iz' && anchor) {
      map.invalidateSize();
      const [wx, wy] = xy(west);
      const traceBounds = L.latLngBounds([ll(wx - 28, wy - 28), ll(wx + 18, wy + 28)]);
      map.fitBounds(traceBounds, { maxZoom: 19, padding: [16, 16] });
    }
  });

  slider.oninput = () => {
    if (selected) {
      const [x, y] = xy(west);
      setPoint(ll(x - Number(slider.value), y), true);
    }
  };
  slider.onchange = () => say(label.textContent);

  function choose() {
    const row = buildings[select.selectedIndex];
    if (row) setBuilding(row.shape.map(([x, y]) => [y, x]), Number(row.levels), row.name || ('OSM ' + row.id), 'OSM kat etiketi', !row.custom);
  }
  select.onchange = choose;
  switchMode('mesafe');

  const ready = fetch('./buildings.json').then(r => r.json()).then(rows => {
    buildings = [3, 4, 15].map(n => rows.find(r => Number(r.levels) === n)).filter(Boolean);
    buildings.forEach(r => select.add(new Option((r.name || 'Kayaşehir Pilot Bina ' + r.id) + ' · ' + r.levels + ' kat')));
    select.selectedIndex = Math.min(1, buildings.length - 1);
  }).catch(() => { label.textContent = 'Pilot bina kayıtları açılamadı.'; });

  return {
    async start(initialMode = 'mesafe') {
      await ready;
      choose();
      switchMode(initialMode);
      panel.scrollIntoView({ block: 'start' });
    },
    reset() {
      endWalk();
      selected = null;
      traces.clearLayers();
      marks.clearLayers();
      strokes = [];
      stop();
      label.textContent = 'Pilot örneği açın veya kat etiketi olan bir bina seçin.';
    },
    pick(p) {
      if (mode === 'mesafe' && selected) { setPoint(p, true); return true; }
      return false;
    },
    building(coords, level, name) {
      if (!/^\d+(?:\.\d+)?$/.test(level || '')) return;
      const option = new Option(name + ' · ' + level + ' kat');
      select.add(option);
      buildings.push({ shape: coords.map(([y, x]) => [x, y]), levels: level, name, custom: true });
      select.selectedIndex = select.length - 1;
      switchMode('mesafe');
      setBuilding(coords, Number(level), name, 'OSM kat etiketi', false);
    }
  };
}
