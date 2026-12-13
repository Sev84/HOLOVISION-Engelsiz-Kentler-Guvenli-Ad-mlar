import { buildingAR } from './bina-ar.js';
import { groundRadar } from './zemin.js';

const section = document.createElement('section');
section.className = 'district';
section.innerHTML = '<h2>İlçe radar haritası</h2><form><label for="district-name">İlçe veya ilçe, il</label><input id="district-name" placeholder="Örn. Çankaya, Ankara" required maxlength="100"><button>İlçeyi ara</button></form><div class="district-choices"></div><h3 id="district-title">Başakşehir · Kayaşehir Pilot Alanı</h3><p>Bir noktaya dokunun, kendi ilçenizi arayın veya Kayaşehir pilot binalarını/zemin izlerini açın. Yakındaki bina izleri mavi çizilir.</p><div id="district-map" aria-label="İlçe ve yakın bina haritası"></div><button type="button" id="district-center">Haritanın merkezini sorgula</button> <a href="https://www.turkiye.gov.tr/arama?aranan=Riskli+Yap%C4%B1+Tespiti" target="_blank" rel="noopener">e-Devlet · Riskli yapı tespiti ↗</a><p role="status" id="district-status">Genel ilçe görünümü · Bina sorgusu için bir nokta seçin veya pilot binaları yükleyin.</p><div id="district-detail" aria-live="polite"></div><details hidden><summary>Yakındaki bina kayıtları</summary><div id="district-buildings"></div></details><small>Harita ve bina izleri © OpenStreetMap katkıda bulunanlar. İlçe araması Esri. Resmî bina risk kayıtları bu sürüme bağlı değildir.</small>';
document.querySelector('main').prepend(section);

const el = id => document.getElementById(id);
const m = L.map('district-map', { scrollWheelZoom: false }).setView([41.1095, 28.7765], 13);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);

const layer = L.layerGroup().addTo(m),
      status = el('district-status'),
      choices = section.querySelector('.district-choices'),
      details = el('district-buildings').closest('details'),
      list = el('district-buildings'),
      info = el('district-detail');

const setDistrictHeading = txt => { el('district-title').textContent = txt; };

const groundPanel = document.createElement('section');
const launch = document.createElement('button');
launch.type = 'button';
launch.textContent = 'Dış mekân · Zemin izlerini keşfet';
launch.id = 'ground-start';
section.querySelector('#district-map').before(launch, groundPanel);

const ground = groundRadar(m, groundPanel, setDistrictHeading);
launch.onclick = () => {
  setDistrictHeading('Başakşehir · Kayaşehir Pilot Alanı (Örnek Zemin İzleri)');
  status.textContent = 'Kayaşehir pilot zemin izleri ve 1,5H aile buluşma simülasyonu açıldı.';
  ground.start('mesafe');
};
if (location.hash === '#zemin') ground.start('mesafe');

const arHost = document.createElement('section');
arHost.id = 'bina-ar';
el('district-map').after(arHost);
const ar = buildingAR(m, arHost);

const pilot = document.createElement('button');
pilot.type = 'button';
pilot.textContent = 'Pilot haritada bina seç';
pilot.id = 'ar-pilot';
el('district-map').before(pilot);

let seq = 0, controller = null, districtRequest = 0;

function clearBuildings() {
  ar.clear();
  ground.reset();
  seq++;
  controller?.abort();
  layer.clearLayers();
  list.replaceChildren();
  info.replaceChildren();
  details.hidden = true;
  details.open = false;
}

pilot.onclick = async () => {
  clearBuildings();
  setDistrictHeading('Başakşehir · Kayaşehir Pilot Alanı (35 Örnek Bina İzi)');
  const token = seq;
  try {
    const rows = await fetch('./buildings.json').then(r => r.json());
    if (token !== seq) return;
    const group = L.featureGroup().addTo(layer);
    for (const row of rows) {
      const coords = row.shape.map(([x, y]) => [y, x]);
      const name = row.name || 'OSM ' + row.id;
      const choose = () => {
        setDistrictHeading('Başakşehir · Kayaşehir Pilot Alanı (' + name + ')');
        ar.select(coords, name, { 'building:levels': row.levels });
      };
      const poly = L.polygon(coords, { color: row.levels ? '#31aac4' : '#86949b', bubblingMouseEvents: false }).addTo(group);
      poly.on('click', choose);
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = name;
      b.onclick = choose;
      list.append(b);
    }
    m.invalidateSize();
    m.fitBounds(group.getBounds(), { padding: [12, 12] });
    details.hidden = false;
    status.textContent = 'Kayaşehir pilot binaları yüklendi (' + rows.length + ' bina). Bir bina izine dokunun; mavi binalarda kat kaydı vardır.';
  } catch {
    status.textContent = 'Pilot bina kayıtları açılamadı.';
  }
};

if (location.hash === '#bina-ar') queueMicrotask(() => { pilot.click(); el('district-map').scrollIntoView({ block: 'center' }); });

// Connect #field-pick-pilot button from Kamera ve bina radarı tab
const fieldPickBtn = document.getElementById('field-pick-pilot');
if (fieldPickBtn) {
  fieldPickBtn.onclick = () => {
    pilot.click();
    el('district-map').scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
}

function selectDistrict(c) {
  districtRequest++;
  clearBuildings();
  choices.replaceChildren();
  setDistrictHeading(c.address);
  m.invalidateSize();
  if (c.extent) m.fitBounds([[c.extent.ymin, c.extent.xmin], [c.extent.ymax, c.extent.xmax]], { maxZoom: 13 });
  else m.setView([c.location.y, c.location.x], 12);
  status.textContent = c.address + ' görünümü açıldı. Binaları incelemek için haritada bir noktaya dokunun.';
}

section.querySelector('form').onsubmit = async e => {
  e.preventDefault();
  const term = el('district-name').value.trim();
  if (!term) return;
  clearBuildings();
  const token = ++districtRequest;
  choices.replaceChildren();
  status.textContent = 'İlçe aranıyor…';
  try {
    const url = new URL('https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates');
    url.search = new URLSearchParams({ f: 'json', SingleLine: term, sourceCountry: 'TUR', outFields: 'Type,Region,City,Addr_type', maxLocations: '15' });
    const r = await fetch(url, { signal: AbortSignal.timeout(18000) });
    if (!r.ok) throw Error();
    const data = await r.json();
    if (!Array.isArray(data.candidates)) throw Error();
    if (token !== districtRequest) return;
    const norm = s => s.toLocaleLowerCase('tr').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replaceAll('ı', 'i');
    const key = norm(term.split(',')[0].trim());
    const hits = data.candidates
      .filter(c => ['County', 'City'].includes(c.attributes?.Type) && norm(c.address.split(',')[0].trim()).includes(key))
      .sort((a, b) => Number(b.attributes.Type === 'County') - Number(a.attributes.Type === 'County'));
    const items = [...new Map(hits.slice().reverse().map(c => [c.address, c])).values()].reverse();
    if (items.length === 1) { selectDistrict(items[0]); return; }
    for (const c of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c.address;
      b.onclick = () => selectDistrict(c);
      choices.append(b);
    }
    status.textContent = items.length ? 'Aradığınız ilçeyi listeden seçin.' : 'Eşleşme bulunamadı. İlçe ve il adını virgülle ayırarak deneyin.';
  } catch {
    if (token === districtRequest) status.textContent = 'İlçe arama servisine ulaşılamadı. Harita üzerinden nokta seçebilirsiniz.';
  }
};

async function inspect(point) {
  districtRequest++;
  choices.replaceChildren();
  clearBuildings();
  const token = seq;
  const bounds = point.toBounds(350);
  m.invalidateSize();
  m.fitBounds(bounds, { padding: [10, 10], maxZoom: 17 });
  L.rectangle(bounds, { color: '#dac485', weight: 1, dashArray: '4 6', fill: false, interactive: false }).addTo(layer);
  status.textContent = 'Seçilen alanın bina izleri sorgulanıyor…';
  controller = new AbortController();
  const active = controller;
  const timeout = setTimeout(() => active.abort(), 20000);
  try {
    const r = await fetch('https://api.openstreetmap.org/api/0.6/map.json?bbox=' + bounds.toBBoxString(), { signal: active.signal });
    if (!r.ok) throw Error();
    const d = await r.json();
    if (!Array.isArray(d.elements)) throw Error();
    if (token !== seq) return;
    const nodes = new Map(d.elements.filter(x => x.type === 'node').map(x => [x.id, [x.lat, x.lon]]));
    let count = 0;
    for (const w of d.elements) {
      if (w.type !== 'way' || !w.tags?.building || w.tags.building === 'no' || w.nodes?.length < 4 || w.nodes[0] !== w.nodes.at(-1)) continue;
      const coords = w.nodes.map(id => nodes.get(id));
      if (coords.some(v => !v)) continue;
      const poly = L.polygon(coords, { color: '#298bc1', fillColor: '#56b7e8', fillOpacity: .32, weight: 2, bubblingMouseEvents: false }).addTo(layer);
      const name = w.tags.name || 'Bina ' + w.id;
      function show() {
        ar.select(coords, name, w.tags);
        const a = document.createElement('a');
        a.href = 'https://www.openstreetmap.org/way/' + w.id;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = 'OSM bina kaydı ↗';
        const title = document.createElement('strong');
        title.textContent = name;
        const line = document.createElement('p');
        line.textContent = 'Kat etiketi: ' + (w.tags['building:levels'] || 'bilgi yok') + ' · Resmî risk durumu: veri yok.';
        info.replaceChildren(title, line, a);
        if (/^\d+$/.test(w.tags['building:levels'] || '')) {
          const bands = document.createElement('button');
          bands.type = 'button';
          bands.textContent = 'Bu binanın 1,5H zemin şeritlerini dene';
          bands.onclick = () => ground.building(coords, w.tags['building:levels'], name);
          info.append(' ', bands);
        }
        poly.bindTooltip(name.replace(/[&<>]/g, '')).openTooltip();
      }
      poly.on('click', show);
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = name;
      b.onclick = () => { show(); info.scrollIntoView({ block: 'center' }); };
      list.append(b);
      count++;
    }
    details.hidden = !count;
    status.textContent = count ? count + ' bina izi bulundu. Ayrıntı için binaya dokunun.' : 'Bu alanda kapalı bina izi kaydı bulunamadı.';
  } catch {
    if (token === seq) status.textContent = 'Bina servisi bu sorguya yanıt vermedi. Başka bir nokta seçebilir veya tekrar deneyebilirsiniz.';
  } finally {
    clearTimeout(timeout);
  }
}

m.on('click', e => { if (!ground.pick(e.latlng)) inspect(e.latlng); });
el('district-center').onclick = () => inspect(m.getCenter());
document.querySelector('#versions ul')?.insertAdjacentHTML('afterbegin', '<li><strong>V15 · Hareketli radar girişi</strong><p><a href="../risk-radarlari-v15/">Siteyi aç</a></p></li>');

const intro = document.querySelector('.hero > p:last-of-type');
if (intro) intro.textContent = 'Çevreni gözlemle, 1,5H mesafeyi modelle, resmî toplanma alanını doğrula ve isimli Afet Bilinci Rozeti sertifikanı al.';

import('./sahne.js').then(() => import('./rehber.js'));
