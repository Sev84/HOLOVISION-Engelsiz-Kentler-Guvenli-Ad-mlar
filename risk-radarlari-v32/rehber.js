const pages = [
  ['★', 'Öğrenci Afet Görevi ve Sertifika', 'Gerçek fotoğraf, 1,5H mesafe simülasyonu ve AFAD doğrulamasıyla 100 tam puan kazanın.', 'Üç adımı tamamlayın; ad-soyad yazarak Afet Bilinci Rozeti sertifikanızı PNG olarak cihazınıza indirin.', 'lesson-start'],
  ['📋', 'Öğretmen 40 Dk Ders Akışı', 'Sınıf içi uygulamaya hazır 4 aşamalı ders planını ve kazanım özetini açın.', '0–10 dk gözlem, 10–25 dk simülasyon, 25–35 dk resmî sorgu ve 35–40 dk sertifika çıktısı adımlarını izleyin.', 'teacher-plan'],
  ['⌖', 'İlçe ve Bina Radar Haritası', 'Türkiye genelinde bir ilçeyi arayın veya Kayaşehir pilot binalarını yükleyin.', 'Mavi bina izine dokunarak kat etiketini, 1,5H zemin şeritlerini ve kamera/AR seçeneklerini açın.', 'pilot'],
  ['◎', 'Aile Buluşma Oyunu (1,5H)', 'Bina çevresindeki 0,5H, H, 1,5H ve 2H renkli yayları etkileşimli sürgüyle deneyin.', 'Kaydırıcıyı hareket ettirin; örnek 1,5H sınırına ve aile buluşma noktasına kalan mesafeyi karşılaştırın.', 'ground-start'],
  ['♫', 'Renkli Zemin İzleri', 'Park, durak, sosyal alan ve hastanenin sesli yönlendirme izlerini keşfedin.', '“Renkli izler” görünümünde bir simgeye dokunun veya yürüyüş benzetimini başlatın.', 'traces'],
  ['▦', 'Saha ve CBS / Uydu Verisi', 'ArcGIS GeoJSON katmanlarını ve canlı Copernicus Sentinel-2 uydu çekimlerini sorgulayın.', 'Son 5 uydu çekiminin tarih ve bulut oranını okuyun; saha gözlem haritasına geçiş yapın.', 'gis-button'],
  ['⌕', 'Gerçek Harita ve Yükselti', 'Kayaşehir kamusal yer kayıtlarını, 10 m yükselti eğrilerini ve yakın çevrenizi inceleyin.', 'Yer türünü filtreleyin, gözlem kaydedin ve Google Earth için KML çıktısı indirin.', 'geo-button'],
  ['▣', 'Kamera, Fotoğraf ve Bina Radarı', 'Cihazdan saha fotoğrafı yükleyin veya pusula yönüyle çevredeki bina izlerini tarayın.', 'Fotoğraftan yapı dayanımı ölçülmez; konum ve yön ile harita adayı eşleştirilir.', 'field-button'],
  ['◈', 'Özgün Ayakkabı Çizimleri', '2023 INNOVA-TEAM akıllı ayakkabı modülünün teknik görünüşlerini inceleyin.', 'Sunum paftası, üstten, yandan ve perspektif şemalarda Arduino Uno, RFID ve RGB sensör yerleşimini görün.', 'model-button'],
  ['♪', 'RFID Toplanma Levhası Eşleşmesi', 'Ayakkabıdaki RFID okuyucunun kayıtlı ve tanımsız zemin etiketine tepkisini deneyin.', '“Kayıtlı etiketi okut” düğmesiyle sesli toplanma alanı geri bildirimini dinleyin.', 'shoe-button'],
  ['▧', '3B Eğitim Maketi ve Renderlar', 'Dört Blender stüdyo açısını ve döndürülebilir 3B GLB sahnesini aynı sayfada açın.', 'Sola/sağa döndürün, ayakkabıyı yakından inceleyin veya .glb dosyasını indirin.', 'renderler'],
  ['♬', 'Sesli Yönerge Başlangıcı', 'Öğrenci afet görevini Türkçe sesli anlatım eşliğinde adım adım başlatın.', 'Sesli yönerge düğmesi tanıtım videosunu duraklatır ve 1. görev adımını seslendirir.', 'tour-start'],
  ['♟', 'Katılım Halkaları ve Anonim Sayım', 'Radar haritasındaki katılım sıklığını ve isteğe bağlı anonim oturum istatistiklerini görün.', 'Kişisel veri paylaşılmadan eğitim tamamlama halkaları görüntülenir.', 'rr-toggle'],
  ['◷', 'Geliştirme Arşivi (V31 → V01)', 'Projenin tüm önceki geliştirme sürümlerine sayfa altındaki arşivden ulaşın.', 'Alt bilgideki “Geliştirme Arşivi ve Önceki Sürümler” kutusunu açarak kronolojik geçmişi inceleyin.', 'versions-fold']
];

const hero = document.querySelector('.hero');
const guide = document.createElement('section');
guide.id = 'kullanim';
guide.setAttribute('aria-label', 'Kullanım rehberi');
guide.innerHTML = '<h2>Nereden başlayayım?</h2><div class="guide-short"></div><details><summary>☰ Tüm işlev alanları · 14 ekranlık kullanım rehberi</summary><label>İşlev alanı seçin <select></select></label><h3></h3><p></p><p></p><button type="button">Bu işlev alanını aç →</button></details>';
hero.after(guide);

const style = document.createElement('style');
style.textContent = '#kullanim{max-width:1100px;margin:1rem auto;padding:1rem;border:1px solid #48515b;border-radius:14px;background:#15212b;color:#fff}#kullanim h2{font-size:1.3rem;margin:0 0 .6rem}#kullanim details{margin-top:.7rem}#kullanim summary{cursor:pointer;padding:.6rem 0;color:#ffd797;font-weight:650}#kullanim select{max-width:100%}.guide-short{display:flex;gap:.55rem;flex-wrap:wrap}.guide-short button{min-height:44px;font-weight:650}.guide-short button:first-child{border-color:#5bd5a4;background:#15382f}#district-buildings button{margin:.2rem;min-height:42px}';
document.head.append(style);

const detail = guide.querySelector('details'), sel = guide.querySelector('select'), desc = guide.querySelectorAll('p');
pages.forEach(([icon, name], i) => sel.add(new Option(icon + ' ' + name, i)));

function show(i) {
  sel.value = i;
  const row = pages[i];
  guide.querySelector('h3').textContent = row[0] + ' ' + row[1];
  desc[0].textContent = row[2];
  desc[1].textContent = row[3];
}
sel.onchange = () => show(Number(sel.value));
show(0);

function open(i) {
  const key = pages[i][4], by = id => document.getElementById(id);
  let t = by(key);
  if (key === 'lesson-start') {
    document.getElementById('hero-start-lesson')?.click();
    return;
  }
  if (key === 'teacher-plan') {
    by('lesson-button')?.click();
    const tb = by('teacher-plan-box');
    if (tb) { tb.open = true; tb.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    return;
  }
  if (key === 'renderler') {
    const mk = by('model-kosesi');
    if (mk) mk.open = true;
    const s21 = by('sahne-21');
    if (s21) s21.open = true;
    t = by('renderler') || mk;
  } else if (key === 'versions-fold') {
    if (t) t.open = true;
  } else if (key === 'pilot') {
    if (!document.querySelector('#district-map path.leaflet-interactive')) by('ar-pilot')?.click();
    t = by('district-map');
  } else if (key === 'traces') {
    by('ground-start')?.click();
    document.querySelector('#zemin [data-mode=iz]')?.click();
    t = by('ground-palette');
  } else if (t?.getAttribute('role') === 'tab') {
    t.click();
    t = by(t.getAttribute('aria-controls'));
  } else if (key === 'rr-toggle') {
    if (t?.getAttribute('aria-expanded') === 'false') t.click();
    t = by('rr-panel');
  } else if (t?.tagName === 'BUTTON') {
    t.click();
    if (key === 'ground-start') t = by('ground-distance');
  }
  t?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

detail.querySelector('button').onclick = () => open(Number(sel.value));

for (const [i, title] of [
  [0, '★ Öğrenciyim · Göreve Başla'],
  [1, '📋 Öğretmenim · 40 Dk Ders Akışı'],
  [2, '⌖ Haritada Binamı Seç'],
  [3, '◎ 1,5H Radar Oyununu Dene']
]) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = title;
  b.onclick = () => open(i);
  guide.querySelector('.guide-short').append(b);
}

const list = document.querySelector('#district-buildings');
if (list) {
  const search = document.createElement('input'), more = document.createElement('button');
  search.type = 'search';
  search.placeholder = 'Bina adı veya OSM kodu';
  search.setAttribute('aria-label', 'Bina listesini filtrele');
  more.type = 'button';
  more.textContent = 'Daha fazla bina göster';
  list.before(search);
  list.after(more);
  let limit = 10;
  function filter() {
    const s = search.value.toLocaleLowerCase('tr').trim();
    let n = 0;
    for (const b of list.children) {
      if (!b.dataset.label) { b.dataset.label = b.textContent; b.textContent = '▦ ' + b.textContent; }
      const match = b.dataset.label.toLocaleLowerCase('tr').includes(s);
      b.hidden = !match || n >= limit;
      if (match) n++;
    }
    more.hidden = n <= limit;
  }
  search.oninput = () => { limit = 10; filter(); };
  more.onclick = () => { limit += 10; filter(); };
  new MutationObserver(filter).observe(list, { childList: true });
  filter();
}
if (location.hash === '#kullanim') { detail.open = true; guide.scrollIntoView({ block: 'start' }); }
