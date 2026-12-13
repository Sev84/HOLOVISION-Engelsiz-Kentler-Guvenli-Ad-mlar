const copy = {
  overview: [
    'Başlangıç ekranı, 3 adımlı öğrenci görevi ve ilçe radar haritası bu üst bölümde yer alır.',
    '“1. Adımdan Başla · Öğrenci Afet Görevi” düğmesiyle doğrudan sertifikalı eğitime geçebilir veya haritada kendi ilçenizi arayıp bina/zemin yaylarını inceleyebilirsiniz.'
  ],
  geo: [
    'Kayaşehir pilot haritasını, 10 m eşyükselti eğrilerini ve kendi çevrenizdeki kamusal kayıtları inceleyebilirsiniz.',
    'Kayaşehir pilotunu seçin ya da “Bulunduğum çevreyi göster”e dokunun. Yer türünü filtreleyip listeden bir noktaya gözlem notu ekleyin.'
  ],
  lesson: [
    'Üç adımda gözlem, 1,5H mesafe simülasyonu ve AFAD resmî toplanma alanı doğrulaması yapın; 100 tam puanla isimli Afet Bilinci Rozeti sertifikanızı (PNG) indirin.',
    '1. adımda fotoğraftan cephe veya açık zemini seçin, 2. adımda mesafe sürgüsünü kaydırın, 3. adımda e-Devlet AFAD resmî sorgusunu doğrulayıp ad-soyad yazarak sertifikanızı kaydedin. Öğretmenler üstteki 40 dakikalık ders akışı kutusunu açabilir.'
  ],
  field: [
    'Alan fotoğrafı yükleyebilir, GPS/pusula yönüyle çevredeki OSM bina izlerini ve Marmara deprem kataloğunu inceleyebilirsiniz.',
    '“Pilot fotoğrafını aç” ile örnek cepheyi inceleyin veya “Haritadan Pilot Bina Seç” kısayoluyla doğrudan bina radarına geçin.'
  ],
  gis: [
    'Kayaşehir pilot alanının GeoJSON CBS katmanlarını ve canlı Copernicus Sentinel-2 uydu çekim kayıtlarını inceleyebilirsiniz.',
    '“Son 5 uydu çekimini getir” düğmesiyle çekim tarihini ve bulut oranını sorgulayın; GeoJSON bağlantılarını ArcGIS Map Viewer’a ekleyin.'
  ],
  model: [
    '2023 INNOVA-TEAM akıllı ayakkabı modülünün düzeltilmiş teknik görünüşleri ve 5×5 eğitim risk matrisi buradadır.',
    'Sunum paftası, üstten, yandan, perspektif ve levhada kullanım görünüşleri arasında geçiş yapın; olasılık × şiddet senaryosunu hesaplayın.'
  ],
  shoe: [
    'Görme engelli bireyler için tasarlanan RFID tabanlı toplanma levhası okuyucusunun sesli ve görsel tepkisini deneyin.',
    '“Kayıtlı etiketi okut” ve “Tanımsız etiketi okut” düğmeleriyle sesli geri bildirimi karşılaştırın.'
  ]
};

const tabs = document.getElementById('tabs');
const wrap = document.createElement('div');
wrap.className = 'section-nav';
tabs.before(wrap);
wrap.append(tabs);

function visibleTabs() {
  return [...tabs.children].filter(b => !b.hidden);
}

function arrow(dir, label) {
  const b = document.createElement('button');
  b.className = 'section-arrow';
  b.type = 'button';
  b.textContent = dir < 0 ? '‹' : '›';
  b.setAttribute('aria-label', label);
  b.onclick = () => {
    const list = visibleTabs();
    const idx = list.indexOf(tabs.querySelector('[aria-selected=true]'));
    const nextIdx = Math.max(0, Math.min(list.length - 1, idx + dir));
    list[nextIdx]?.click();
  };
  return b;
}

const prev = arrow(-1, 'Önceki bölümü aç'), next = arrow(1, 'Sonraki bölümü aç');
wrap.prepend(prev);
wrap.append(next);

const help = document.createElement('button');
help.id = 'area-help';
help.type = 'button';
help.setAttribute('aria-haspopup', 'dialog');
help.innerHTML = '<b aria-hidden="true">?</b><span>Bölüm yardımı</span>';
document.body.append(help);

const dlg = document.createElement('dialog');
dlg.id = 'help-sheet';
dlg.setAttribute('aria-labelledby', 'help-title');
dlg.innerHTML = '<h2 id="help-title"></h2><h3>Bu alan nedir?</h3><p></p><h3>Nasıl kullanırım?</h3><p></p><button type="button" autofocus>Kapat</button>';
document.body.append(dlg);

function refresh() {
  const list = visibleTabs();
  const active = tabs.querySelector('[aria-selected=true]') || list[0];
  if (!active) return;
  const tabsTop = wrap.getBoundingClientRect().top;
  const atOverview = scrollY < 240 && tabsTop > innerHeight * 0.62;
  const key = atOverview ? 'overview' : (active.getAttribute('aria-controls') || 'overview');
  const info = copy[key] || copy.overview;
  const heading = atOverview ? 'Başlangıç ve İlçe Radar Haritası' : active.textContent;

  dlg.querySelector('h2').textContent = heading;
  const ps = dlg.querySelectorAll('p');
  ps[0].textContent = info[0];
  ps[1].textContent = info[1];
  help.setAttribute('aria-label', heading + ' bölüm yardımı');

  prev.disabled = active === list[0];
  next.disabled = active === list[list.length - 1];
  if (matchMedia('(max-width:650px)').matches && !atOverview) {
    tabs.scrollLeft += active.getBoundingClientRect().left - tabs.getBoundingClientRect().left - (tabs.clientWidth - active.offsetWidth) / 2;
  }
}

new MutationObserver(refresh).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['aria-selected', 'hidden'], childList: true });
refresh();

help.onclick = () => { refresh(); dlg.showModal(); };
dlg.querySelector('button').onclick = () => dlg.close();
dlg.onclose = () => help.focus({ preventScroll: true });

function compact() {
  help.classList.toggle('compact', scrollY > 100);
  const rect = wrap.getBoundingClientRect();
  help.style.bottom = rect.bottom > innerHeight - 76 && rect.top < innerHeight - 8 ? '80px' : '';
}
addEventListener('scroll', compact, { passive: true });
addEventListener('resize', refresh);
compact();

document.querySelector('#versions ul')?.insertAdjacentHTML('afterbegin', '<li><strong>V13 · Alan fotoğrafı ve kamera</strong><p><a href="../risk-radarlari-v13/">Siteyi aç</a></p></li>');
