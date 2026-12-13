// V33 Per-Section Voiced & Click-Annotated 'İzle' Guide Injector
const guides = [
  {
    selector: '.district',
    slug: 'izle-01',
    dur: '00:22',
    title: 'İlçe Radar Haritası ve 1,5H Aile Buluşma Oyunu',
    summary: 'İlçe arama, 35 pilot binayı yükleme, 1,5H mesafe sürgüsü ve renkli sesli zemin izlerinin kullanımı.'
  },
  {
    selector: '#harita-merkezi',
    slug: 'izle-02',
    dur: '00:21',
    title: 'Radar Haritası · Yer Kayıtları ve Katılım Sıklığı',
    summary: '51 kamusal noktayı filtreleme, listeden yer bulma ve ortak eğitim katılım halkalarını görüntüleme.'
  },
  {
    selector: '#geo',
    slug: 'izle-03',
    dur: '00:21',
    title: 'Gerçek Harita, 10 m Yükselti ve Gözlem Ağı',
    summary: 'Yakın çevre geçişi, 10 m yükselti eğrileri, yerel saha gözlemi kaydetme ve Google Earth KML indirme.'
  },
  {
    selector: '#lesson',
    slug: 'izle-04',
    dur: '00:25',
    title: 'Afet Eğitimi, 40 Dk Öğretmen Akışı ve İsimli Sertifika',
    summary: '40 dakikalık ders planını açma, 3 adımlı görevi tamamlama ve 100 puanla isimli PNG sertifika indirme.'
  },
  {
    selector: '#field',
    slug: 'izle-05',
    dur: '00:22',
    title: 'Kamera, Saha Fotoğrafı ve 3B Bina Radarı',
    summary: 'Pilot cephe fotoğrafı inceleme, pusula yönüyle 3B tel kafes bina hizalama ve son depremler sorgusu.'
  },
  {
    selector: '#gis',
    slug: 'izle-06',
    dur: '00:22',
    title: 'Saha ve CBS · ArcGIS ve Copernicus Uydu Gözlemi',
    summary: 'Canlı Sentinel-2 uydu çekim tarihlerini ve bulut oranlarını sorgulama, GeoJSON ve AFAD doğrulaması.'
  },
  {
    selector: '#model',
    slug: 'izle-07',
    dur: '00:22',
    title: 'Özgün Ayakkabı Çizimleri ve 5×5 Risk Matrisi',
    summary: 'Beş teknik görünüş arasında geçiş yapma ve olasılık × şiddet senaryosunu hesaplayıp seslendirme.'
  },
  {
    selector: '#shoe',
    slug: 'izle-08',
    dur: '00:20',
    title: 'Akıllı Ayakkabı RFID Okuyucu ve 3B Eğitim Maketi',
    summary: 'Kayıtlı ve tanımsız RFID zemin etiketini okutma ve 3B eğitim maketini döndürüp yakınlaştırma.'
  },
  {
    selector: '#model-kosesi > div',
    slug: 'izle-08',
    dur: '00:20',
    title: '3B Eğitim Maketi ve Akıllı Ayakkabı Rehberi',
    summary: '3B eğitim sahnesini döndürme, ayakkabıyı yakından inceleme ve RFID levha eşleşmesine geçiş.'
  }
];

const allVideos = new Set();
function pauseAllExcept(activeVideo) {
  window.speechSynthesis?.cancel();
  const introVid = document.querySelector('#rr-film video');
  if (introVid && introVid !== activeVideo && !introVid.paused) introVid.pause();
  for (const v of allVideos) {
    if (v !== activeVideo && !v.paused) v.pause();
  }
}

function attachGuide(cfg) {
  const host = document.querySelector(cfg.selector);
  if (!host || host.querySelector(':scope > .rr-izle-box')) return false;

  const box = document.createElement('aside');
  box.className = 'rr-izle-box';
  box.setAttribute('aria-label', cfg.title + ' sesli video rehberi');
  box.innerHTML = `
    <div class="rr-izle-head">
      <button type="button" class="rr-izle-btn" aria-expanded="false">
        <span aria-hidden="true">▶</span> <span>İzle · Bu bölümde ne yapılır?</span>
      </button>
      <span class="rr-izle-meta">🔊 Sesli ve tıklamalı anlatım · ${cfg.dur}</span>
    </div>
    <div class="rr-izle-body" hidden>
      <video controls playsinline preload="none" aria-label="${cfg.title} sesli kullanım videosu">
        <track kind="captions" src="./${cfg.slug}.vtt" srclang="tr" label="Türkçe" default>
      </video>
      <p>${cfg.summary}</p>
    </div>`;

  const heading = host.querySelector(':scope > h2, :scope > h3');
  if (heading) heading.after(box);
  else host.prepend(box);

  const btn = box.querySelector('.rr-izle-btn');
  const body = box.querySelector('.rr-izle-body');
  const video = box.querySelector('video');
  allVideos.add(video);

  video.addEventListener('play', () => pauseAllExcept(video));

  btn.onclick = () => {
    const opening = body.hidden;
    body.hidden = !opening;
    btn.setAttribute('aria-expanded', String(opening));
    btn.innerHTML = opening
      ? '<span aria-hidden="true">▾</span> <span>Rehber videosunu kapat</span>'
      : '<span aria-hidden="true">▶</span> <span>İzle · Bu bölümde ne yapılır?</span>';
    if (opening) {
      if (!video.getAttribute('src')) video.src = './' + cfg.slug + '.mp4';
      pauseAllExcept(video);
      video.muted = false;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };
  return true;
}

function mountAll() {
  let done = true;
  for (const g of guides) {
    if (!attachGuide(g)) done = false;
  }
  return done;
}

if (!mountAll()) {
  const obs = new MutationObserver(() => { if (mountAll()) obs.disconnect(); });
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => obs.disconnect(), 8000);
}

// Pause open section video when user switches main tabs
document.getElementById('tabs')?.addEventListener('click', () => pauseAllExcept(null));
