// Bölüm Üstü Gerçek Ekran Kayıtlı Sesli & Tıklamalı İzle Rehberi — AFET QR-DİNASYON WebXR
(function () {
  const MODE = "per_section";
  const ACCENT = "#0ea5e9";
  const ITEMS = [{"id": "izle-01", "selector": "#viewSim", "title": "3B VR Tahliye Simülatörü", "badge": "Bölüm 1 · 3B VR Simülatör", "mp4": "./izle-videolar/izle-01.mp4", "vtt": "./izle-videolar/izle-01.vtt", "steps": ["Sol panelden D1–D4 afet senaryosunu seçin.", "S₀–S₄ yönlendirme rejimini karşılaştırın.", "Canlı engel anahtarlarıyla kapalı kapı veya duman ekleyin.", "1. Şahıs FPS ve sesli yönergeyle rotayı test edin."]}, {"id": "izle-02", "selector": "#viewQr", "title": "Dinamik QR & Braille Kart", "badge": "Bölüm 2 · QR & Braille", "mp4": "./izle-videolar/izle-02.mp4", "vtt": "./izle-videolar/izle-02.vtt", "steps": ["Kat ve koridor düğümünü seçin.", "Çevrimdışı imzalı dinamik QR kodunu üretin.", "Kabartma Braille karşılığını ve zaman damgasını doğrulayın."]}, {"id": "izle-03", "selector": "#viewAnalytics", "title": "4.000 Monte Carlo & AHP", "badge": "Bölüm 3 · Simülasyon Verileri", "mp4": "./izle-videolar/izle-03.mp4", "vtt": "./izle-videolar/izle-03.vtt", "steps": ["Dört bin Monte Carlo koşusu özetini inceleyin.", "T₉₅ tahliye süresi ve M2 yoğunluk eğrisini kıyaslayın.", "Kentsel toplanma alanı AHP skorlarını kontrol edin."]}, {"id": "izle-04", "selector": "#viewMaket", "title": "5 Parçalı Modüler 3B STL", "badge": "Bölüm 4 · 3B STL & Maket", "mp4": "./izle-videolar/izle-04.mp4", "vtt": "./izle-videolar/izle-04.vtt", "steps": ["Beş parçalı modüler 3B STL envanterini inceleyin.", "Kabartma Braille-QR prototiplerine tıklayın.", "Atölye maketi kesit görünümlerini kontrol edin."]}];

  function injectStyle() {
    if (document.getElementById('izle-rehber-style')) return;
    const st = document.createElement('style');
    st.id = 'izle-rehber-style';
    st.textContent = `
      .izle-bar {
        margin: 0 0 14px 0;
        padding: 10px 14px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.92);
        border: 1.5px solid ${ACCENT};
        color: #f8fafc;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        box-shadow: 0 6px 20px rgba(0,0,0,0.18);
      }
      .izle-bar-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
      .izle-bar-meta { display: flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 600; color: #e2e8f0; }
      .izle-pill { display: inline-block; padding: 3px 9px; border-radius: 999px; background: ${ACCENT}; color: #fff; font-size: 11.5px; font-weight: 700; }
      .izle-btn { appearance: none; border: 0; border-radius: 999px; padding: 8px 16px; background: ${ACCENT}; color: #fff; font-weight: 700; font-size: 13.5px; cursor: pointer; }
      .izle-btn:hover { opacity: 0.92; }
      .izle-drawer { display: none; margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(148,163,184,0.28); }
      .izle-drawer.open { display: block; }
      .izle-video { width: 100%; max-width: 820px; border-radius: 10px; background: #020617; display: block; margin: 0 auto 10px auto; }
      .izle-steps { margin: 6px auto 0 auto; max-width: 820px; padding-left: 20px; font-size: 13px; line-height: 1.5; color: #cbd5e1; }
      .izle-multi-wrap { max-width: 1080px; margin: 12px auto; padding: 0 12px; display: grid; gap: 10px; }
    `;
    document.head.appendChild(st);
  }

  function pauseOthers(exceptVideo) {
    document.querySelectorAll('.izle-video').forEach((v) => { if (v !== exceptVideo && !v.paused) v.pause(); });
  }

  function createBar(item) {
    const bar = document.createElement('div');
    bar.className = 'izle-bar';
    bar.setAttribute('data-izle-id', item.id);
    const head = document.createElement('div');
    head.className = 'izle-bar-head';
    const meta = document.createElement('div');
    meta.className = 'izle-bar-meta';
    const pill = document.createElement('span');
    pill.className = 'izle-pill';
    pill.textContent = item.badge;
    const ttl = document.createElement('span');
    ttl.textContent = 'Bu bölümde ne yapılır? · Gerçek ekran kayıtlı sesli rehber';
    meta.appendChild(pill); meta.appendChild(ttl);
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'izle-btn'; btn.setAttribute('aria-expanded', 'false'); btn.textContent = '▶ İzle';
    head.appendChild(meta); head.appendChild(btn);

    const drawer = document.createElement('div');
    drawer.className = 'izle-drawer';
    const video = document.createElement('video');
    video.className = 'izle-video'; video.controls = true; video.playsInline = true; video.preload = 'metadata';
    const src = document.createElement('source'); src.src = item.mp4; src.type = 'video/mp4'; video.appendChild(src);
    const track = document.createElement('track'); track.kind = 'captions'; track.srclang = 'tr'; track.label = 'Türkçe Altyazı'; track.src = item.vtt; track.default = true; video.appendChild(track);
    const ol = document.createElement('ol'); ol.className = 'izle-steps';
    item.steps.forEach((s) => { const li = document.createElement('li'); li.textContent = s; ol.appendChild(li); });
    drawer.appendChild(video); drawer.appendChild(ol);

    btn.addEventListener('click', () => {
      const opening = !drawer.classList.contains('open');
      drawer.classList.toggle('open', opening);
      btn.setAttribute('aria-expanded', String(opening));
      btn.textContent = opening ? '✕ Videoyu Kapat' : '▶ İzle';
      if (opening) { pauseOthers(video); video.play().catch(() => {}); } else { video.pause(); }
    });
    bar.appendChild(head); bar.appendChild(drawer);
    return bar;
  }

  function mount() {
    injectStyle();
    if (MODE === 'top_bar_controls') {
      const anchor = document.querySelector('#controls') || document.querySelector('main') || document.body;
      if (document.querySelector('.izle-multi-wrap')) return;
      const wrap = document.createElement('div'); wrap.className = 'izle-multi-wrap';
      ITEMS.forEach((it) => wrap.appendChild(createBar(it)));
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(wrap, anchor); else document.body.prepend(wrap);
      return;
    }
    ITEMS.forEach((it) => {
      if (document.querySelector(`[data-izle-id="${it.id}"]`)) return;
      let target = document.querySelector(it.selector);
      if (!target) return;
      if (target.tagName === 'CANVAS' && target.parentElement) target = target.parentElement.parentElement || target.parentElement;
      target.insertBefore(createBar(it), target.firstChild);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
