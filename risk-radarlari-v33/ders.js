const lesson = document.querySelector('#lesson');

const teacherBox = document.createElement('details');
teacherBox.id = 'teacher-plan-box';
teacherBox.className = 'fold teacher-box';
teacherBox.innerHTML = `
<summary>📋 Öğretmen İçin 40 Dakikalık Ders Uygulama Akışı ve Kazanım Özeti</summary>
<div class="teacher-steps">
  <div class="teacher-step">
    <b>0–10 dk · 1. Adım: Mekânsal Gözlem</b>
    <p>Kayaşehir pilot fotoğrafı üzerinden bina cephesi, cam/tabela gibi yapısal olmayan dış riskler ile açık zemin ayrımı sınıfça tartışılır.</p>
  </div>
  <div class="teacher-step">
    <b>10–25 dk · 2. Adım: 1,5H Mesafe Deneyi</b>
    <p>Kat sayısı × 3 m yaklaşık yükseklik (H) kabulüyle 0,5H, H, 1,5H ve 2H yayları sürgü ve harita üzerinde karşılaştırılır; bilimsel sınırlılık notu okunur.</p>
  </div>
  <div class="teacher-step">
    <b>25–35 dk · 3. Adım: Resmî Sorgu ve Engelsiz Tasarım</b>
    <p>Haritadaki park etiketi ile e-Devlet AFAD resmî toplanma alanı kaydı arasındaki fark doğrulanır; görme engelliler için RFID/sesli ayakkabı modülü incelenir.</p>
  </div>
  <div class="teacher-step">
    <b>35–40 dk · Değerlendirme ve Sertifika</b>
    <p>Üç adımı tamamlayıp 100 tam puan alan öğrenciler ad-soyad yazarak Afet Bilinci Rozeti sertifikasını (PNG) cihazlarına indirir ve ders çıktısı olarak paylaşır.</p>
  </div>
</div>
<p class="teacher-meta"><strong>Hedef Kazanımlar:</strong> Afet öncesi mekânsal risk okuryazarlığı, geometrik ölçek ve güvenli uzaklaşma muhakemesi, e-Devlet / AFAD resmî veri doğrulaması, kapsayıcı teknoloji farkındalığı. <em>Gizlilik: Öğrenci adları sunucuya iletilmez; sertifika tarayıcı içinde yerel olarak üretilir.</em></p>
`;

const flow = document.createElement('article');
flow.id = 'afet-dersi';
flow.innerHTML = `
<div class="ders-track" aria-label="Eğitim sırası"><b>1 · Gözlem</b><b>2 · Simülasyon</b><b>3 · Doğrulama ve Sertifika</b></div>
<section>
  <small>1 / 3 · Gerçek fotoğraf · Kayaşehir pilot örneği</small>
  <h2>Binanın çevresini oku</h2>
  <p>Bu örnekte Kayaşehir pilot alanındayız. Fotoğrafta binayla ilişkisini incelemek istediğin öğeyi seç.</p>
  <figure>
    <img src="./pilot-hastane.webp" alt="Başakşehir Çam ve Sakura Şehir Hastanesinin dışarıdan görünüşü">
    <figcaption>Başakşehir Çam ve Sakura Şehir Hastanesi · Krnzysf, 2021 · <a href="https://commons.wikimedia.org/wiki/File:Cam-Sakura.jpg" target="_blank" rel="noopener">Fotoğraf</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> · WebP uyarlaması</figcaption>
  </figure>
  <div data-observe><button type="button">Bina cephesi</button> <button type="button">Açık zemin</button></div>
</section>

<section hidden>
  <small>2 / 3 · Eğitim simülasyonu (1,5H Geometrik Model)</small>
  <h2>Bina kenarından uzaklaş</h2>
  <p class="context"></p>
  <p>Şemada kişi işaretini kaydır. Farklı konumlarda metreyi ve yayın rengini karşılaştır.</p>
  <svg viewBox="0 0 480 160" role="img" aria-label="Örnek bina kenarından dışarıya uzanan renkli mesafe yayları">
    <defs><clipPath id="radarclip"><rect x="95" width="385" height="160"/></clipPath></defs>
    <rect width="480" height="160" fill="#12232d"/>
    <g clip-path="url(#radarclip)" fill="none" stroke-width="3">
      <circle cx="95" cy="80" r="72" stroke="#ff4f5d"/>
      <circle cx="95" cy="80" r="144" stroke="#ff983a"/>
      <circle cx="95" cy="80" r="216" stroke="#ffde52"/>
      <circle cx="95" cy="80" r="288" stroke="#65dba5"/>
    </g>
    <rect x="10" y="37" width="85" height="86" rx="3" fill="#728495"/>
    <text x="53" y="87" fill="white" text-anchor="middle">Bina</text>
    <circle id="sim-person" cx="131" cy="80" r="9" fill="white" stroke="#101820" stroke-width="3"/>
  </svg>
  <label>Binaya mesafe <input id="ders-range" type="range" min="0" max="30" value="3"></label>
  <output></output>
  <div class="scope-callout" role="note">
    <strong>Bilimsel Kapsam ve Sınırlılık Notu (1,5H Eğitim Modeli)</strong>
    Şema 12 m (4 kat × 3 m) yüksekliğinde varsayımsal bir eğitim binası kullanır; renkli yaylar 0,5H (6 m), H (12 m), 1,5H (18 m) ve 2H (24 m) geometrik oranlarını gösterir. Yapı yaşı, zemin sınıfı ve mühendislik dayanımı bu modelden ölçülemez; değerler fotoğraftaki yapıya ait resmî güvenlik sınırı değildir.
  </div>
  <button type="button" data-map disabled>3. adım · Haritada doğrula →</button>
</section>

<section hidden>
  <small>3 / 3 · Gerçek harita kaydı ve resmî doğrulama</small>
  <h2>Toplanma alanını nasıl doğrularsın?</h2>
  <p class="context"></p>
  <div id="ders-map" aria-label="Fotoğraftaki hastanenin OpenStreetMap konumu"></div>
  <p>İşaret fotoğraftaki hastanenin konumudur. Ailenle buluşacağın resmî acil toplanma alanını belirlemek için hangisini esas alırsın?</p>
  <button type="button" data-answer="park">Haritadaki en yakın park etiketi</button>
  <button type="button" data-answer="resmi">AFAD’ın e-Devlet resmî alan sorgusu</button>
  <p role="status" data-feedback></p>
  <p><a hidden class="btn-link" data-official href="https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama" rel="noopener" target="_blank">e-Devlet’te AFAD resmî sorgulamayı aç ↗</a></p>
  <div hidden id="course-badge">
    <strong>✦ Afet Bilinci Rozeti Kazanıldı!</strong>
    <p>100 / 100 tam puan · Mekânsal gözlem, 1,5H mesafe simülasyonu ve resmî kaynak doğrulaması başarıyla tamamlandı.</p>
    <div class="cert-builder">
      <strong>🎓 İsimli Afet Bilinci Sertifikası Oluştur (PNG)</strong>
      <div class="cert-fields">
        <label for="cert-student-name">Öğrenci Adı Soyadı
          <input id="cert-student-name" type="text" maxlength="56" placeholder="Örn. Ad Soyad" autocomplete="off">
        </label>
        <label for="cert-student-class">Sınıf / Şube (isteğe bağlı)
          <input id="cert-student-class" type="text" maxlength="24" placeholder="Örn. 10-A" autocomplete="off">
        </label>
      </div>
      <canvas id="cert-preview-canvas" width="1200" height="780" aria-label="Afet Bilinci Rozeti sertifika önizlemesi"></canvas>
      <div class="controls">
        <button type="button" id="cert-download-btn">🎓 İsimli Sertifikayı İndir (PNG)</button>
        <button type="button" id="badge-share">Eğitim noktasının ortak sayacına katıl</button>
      </div>
      <small>Ad-soyad bilgisi hiçbir sunucuya gönderilmez; sertifika görseli yalnızca cihazınızda üretilir.</small>
      <p id="badge-share-status" role="status"></p>
    </div>
  </div>
</section>
<div class="ders-actions"><button type="button" data-back hidden>← Geri</button><button type="button" data-reset hidden>Yeniden başla</button></div>`;

lesson.prepend(flow);
lesson.prepend(teacherBox);

const panels = [...flow.querySelectorAll(':scope > section')];
const range = flow.querySelector('#ders-range');
let stage = 0, observation = '', moved = false, map;
const el = s => flow.querySelector(s);

function reading() {
  const m = Number(range.value);
  return m + ' m · ' + (['Kırmızı (0–0,5H)', 'Turuncu (0,5H–H)', 'Sarı (H–1,5H)', 'Yeşil (1,5H–2H)', '2H yayının dışı'][Math.min(4, Math.floor(m / 6))]);
}

function draw() {
  el('output').textContent = reading();
  el('#sim-person').setAttribute('cx', 95 + Number(range.value) * 12);
}

function renderCertificateCanvas() {
  const canvas = el('#cert-preview-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const rawName = (el('#cert-student-name').value || '').trim();
  const rawClass = (el('#cert-student-class').value || '').trim();
  const displayName = rawName || 'Öğrenci Adı Soyadı';
  const todayStr = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeZone: 'Europe/Istanbul' }).format(new Date());

  // Deep emerald/slate background gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#0d1b24');
  grad.addColorStop(0.55, '#132830');
  grad.addColorStop(1, '#182232');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Decorative radar arcs in top-right corner
  const arcColors = ['rgba(255,79,93,0.20)', 'rgba(255,152,58,0.20)', 'rgba(255,222,82,0.20)', 'rgba(101,219,165,0.24)'];
  arcColors.forEach((col, idx) => {
    ctx.beginPath();
    ctx.arc(W - 90, 95, 75 + idx * 52, 0, Math.PI * 2);
    ctx.strokeStyle = col;
    ctx.lineWidth = 4;
    ctx.stroke();
  });

  // Double gold/emerald border
  ctx.strokeStyle = '#d8b87b';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = 'rgba(146,227,203,0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  // Header tag
  ctx.fillStyle = '#92e3cb';
  ctx.font = '700 21px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOLO-VISION · ENGELSİZ RİSK RADARLARI EĞİTİM PLATFORMU', W / 2, 108);

  // Main title
  ctx.fillStyle = '#fff3d6';
  ctx.font = '800 48px system-ui, -apple-system, sans-serif';
  ctx.fillText('AFET BİLİNCİ ROZETİ SERTİFİKASI', W / 2, 174);

  // Gold emblem circle
  ctx.beginPath();
  ctx.arc(W / 2, 255, 48, 0, Math.PI * 2);
  ctx.fillStyle = '#2b261d';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#f59e0b';
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('100', W / 2, 253);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('TAM PUAN', W / 2, 274);

  // Student Name
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 20px system-ui, sans-serif';
  ctx.fillText('Bu başarı belgesi aşağıdaki katılımcıya verilmiştir:', W / 2, 346);

  ctx.fillStyle = rawName ? '#ffffff' : '#9fb3c8';
  ctx.font = '800 44px system-ui, -apple-system, sans-serif';
  ctx.fillText(displayName, W / 2, 408);

  if (rawClass) {
    ctx.fillStyle = '#92e3cb';
    ctx.font = '600 23px system-ui, sans-serif';
    ctx.fillText('Sınıf / Grup: ' + rawClass, W / 2, 446);
  }

  // Divider line
  ctx.beginPath();
  ctx.moveTo(220, 472);
  ctx.lineTo(W - 220, 472);
  ctx.strokeStyle = 'rgba(216,184,123,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Completed modules summary
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 22px system-ui, sans-serif';
  ctx.fillText('1. Mekânsal Çevre ve Cephe Gözlemi   ·   2. 1,5H Geometrik Mesafe Simülasyonu', W / 2, 520);
  ctx.fillText('3. OpenStreetMap & e-Devlet AFAD Resmî Acil Toplanma Alanı Doğrulaması', W / 2, 556);

  // Completed pillars chips
  const chips = ['✓ Gözlem: ' + (observation || 'Tamamlandı'), '✓ 1,5H Mesafe Modeli', '✓ AFAD Resmî Sorgu Bilinci', '✓ 100 / 100 Puan'];
  ctx.font = '600 17px system-ui, sans-serif';
  const startX = 135, gap = 238;
  chips.forEach((ch, idx) => {
    const cx = startX + idx * gap;
    ctx.fillStyle = '#16302b';
    ctx.strokeStyle = '#5bd5a4';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx, 594, 222, 42, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d1fae5';
    ctx.fillText(ch.slice(0, 26), cx + 111, 621);
  });

  // Footer date & verification note
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Tamamlama Tarihi: ' + todayStr, 86, 706);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fde68a';
  ctx.fillText('Doğrulama: Yerel Tarayıcı Sertifikası · V32', W - 86, 706);
}

function show(i, scroll = true) {
  stage = i;
  panels.forEach((p, n) => p.hidden = n !== i);
  flow.querySelectorAll('.ders-track b').forEach((tag, n) => tag.toggleAttribute('data-current', i === n));
  el('[data-back]').hidden = !i;
  el('[data-reset]').hidden = i !== 2;
  if (i === 1) {
    panels[i].querySelector('.context').textContent = 'Fotoğraftaki seçimin: ' + observation + '. Şimdi modeldeki bina ile kişi arasındaki mesafeyi incele.';
  }
  if (i === 2) {
    panels[i].querySelector('.context').textContent = 'Gözlemin: ' + observation + '. Simülasyonda başlangıç 3 m, son konum ' + reading() + '. Şimdi gerçek haritaya dön.';
    if (!map) {
      const dataset = JSON.parse(document.querySelector('#dataset').textContent);
      const site = dataset.features.find(f => f.properties.name.includes('Çam ve Sakura Şehir Hastanesi'));
      if (site) {
        const [lon, lat] = site.geometry.coordinates;
        map = L.map('ders-map', { scrollWheelZoom: false }).setView([lat, lon], 15);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap katkıda bulunanlar' }).addTo(map);
        L.circleMarker([lat, lon], { radius: 8, color: '#ffaf71', fillOpacity: .9 }).addTo(map).bindTooltip('Çam ve Sakura Şehir Hastanesi', { permanent: true, direction: 'top' });
      }
    }
    setTimeout(() => map?.invalidateSize(), 60);
    renderCertificateCanvas();
  }
  if (scroll) {
    flow.tabIndex = -1;
    flow.focus({ preventScroll: true });
    flow.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
  }
}

function reset() {
  observation = '';
  range.value = 3;
  moved = false;
  el('[data-map]').disabled = true;
  el('[data-feedback]').textContent = '';
  el('[data-official]').hidden = true;
  el('#course-badge').hidden = true;
  el('#badge-share-status').textContent = '';
  draw();
  show(0);
}

flow.querySelector('[data-observe]').onclick = e => {
  const b = e.target.closest('button');
  if (b) { observation = b.textContent; show(1); }
};
range.oninput = () => { moved = true; draw(); el('[data-map]').disabled = false; };
el('[data-map]').onclick = () => { if (moved) show(2); };
el('[data-back]').onclick = () => show(Math.max(0, stage - 1));
el('[data-reset]').onclick = reset;

flow.querySelectorAll('[data-answer]').forEach(b => b.onclick = () => {
  const ok = b.dataset.answer === 'resmi';
  el('[data-feedback]').textContent = ok
    ? 'Tebrikler! Üç adımı da doğru tamamladın. Resmî sorguda kendi adresin için belirlenen toplanma alanını doğrulayabilir ve aşağıdan isimli sertifikanı indirebilirsin.'
    : 'Park etiketi yalnızca alanın günlük kullanım türünü gösterir. Resmî acil toplanma alanı statüsünü hangi kurum kaydından doğrulamalısın?';
  el('[data-official]').hidden = !ok;
  el('#course-badge').hidden = !ok;
  if (ok) {
    renderCertificateCanvas();
    window.dispatchEvent(new Event('rr-earned'));
  }
});

el('#cert-student-name').addEventListener('input', renderCertificateCanvas);
el('#cert-student-class').addEventListener('input', renderCertificateCanvas);
el('#cert-download-btn').onclick = () => {
  renderCertificateCanvas();
  const canvas = el('#cert-preview-canvas');
  const rawName = (el('#cert-student-name').value || '').trim();
  const safeSlug = (rawName || 'Ogrenci')
    .toLocaleLowerCase('tr')
    .replace(/[^a-z0-9çğıöşü]+/gi, '_')
    .replace(/^_+|_+$/g, '') || 'ogrenci';
  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Afet_Bilinci_Rozeti_' + safeSlug + '.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 25000);
  }, 'image/png');
};

el('#badge-share').onclick = () => window.dispatchEvent(new Event('rr-share'));
draw();
show(0, false);

export function startLesson() {
  document.querySelector('#lesson-button').click();
  reset();
}
export function openTeacherPlan() {
  document.querySelector('#lesson-button').click();
  teacherBox.open = true;
  teacherBox.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
