(() => {
  const shoeIcon='<svg viewBox="0 0 80 50" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M5 32 10 10l9 7 8-3 6-8 13 13 10 6 15 4q5 1 4 9H5zM5 38q28 5 70 0M33 13l-5 6m11-1-5 6m11-2-5 6"/></svg>';
  const shoe=document.createElement('section');shoe.id='shoe';shoe.hidden=true;shoe.className='classroom shoe-demo';
  shoe.innerHTML='<div class="shoe-drawing">'+shoeIcon+'</div><h3>Ayakkabı nasıl uyarır?</h3><p>Engelsiz Kentler’de geliştirilen ayakkabının ses ve titreşim mantığını bir maket senaryosuyla deneyin.</p><button id="shoe-try">Maket engelini canlandır</button><p role="status" id="shoe-status"></p><p class="hint">Şematik eğitim gösterimi. Telefonun kamerası gerçek bir engel sensörü olarak kullanılmaz.</p><div class="controls"><button data-next="field">Kamera radarına geç</button><button data-next="geo">Haritaya geç</button></div>';
  const lesson=document.createElement('details');
  lesson.innerHTML='<summary>Toplanma levhası ve Güvenli Adım etkinliği</summary><p>2023 tarihli INNOVA-TEAM tasarımında ayakkabıdaki RFID okuyucu, levhadaki etiketi tanıyınca sesli bilgi veriyordu. Bu masa başı etkinliğinde aynı fikri maket üzerinde inceleyin.</p><p>Maket üzerinde üç gözlem noktası seçin. Metre değerleri senaryo etiketidir. Gerçek binalar için güvenli yaklaşma mesafesi belirlemez.</p><div class="live-row"></div><p role="status"></p>';
  const prompts=['Levhanın yerini makette göster. Üzerinde hangi işareti görüyorsun?','Levha ile arandaki görüş çizgisini izle. Görüşü kesen bir maket parçası var mı?','Kartın sesli bilgisini arkadaşına aktar. Toplanma alanını hangi resmî kaynaktan doğrularsın?'];
  [2,4,6].forEach((distance,index)=>{const button=document.createElement('button');button.textContent=distance+' m';button.onclick=()=>{lesson.querySelector('[role=status]').textContent=prompts[index]};lesson.querySelector('.live-row').append(button)});
  shoe.append(lesson);
  document.querySelector('.workspace-body').append(shoe);
  document.getElementById('shoe-try').onclick=()=>{
    const msg='Maket senaryosunda önünüzde bir engel var.';
    const buzz=navigator.vibrate?.([120,80,120]);
    document.getElementById('shoe-status').textContent=msg+(buzz?' Titreşim istendi.':'');
    if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(msg);u.lang='tr-TR';speechSynthesis.speak(u);}
  };

  const tabs = [...document.querySelectorAll('#tabs button')];
  const keys = tabs.map(tab=>tab.getAttribute('aria-controls'));
  const fragments=['harita','maket','kamera','ayakkabi','egitim','saha','surumler'];
  let current, fitted=false;
  function select(index) {
    const key=keys[index];
    if(current===key)return;
    if(current==='field')window.dispatchEvent(new Event('radar-view-close'));
    document.getElementById('card-sound').pause();
    window.speechSynthesis?.cancel();
    const lesson=document.querySelector('#lesson iframe');
    lesson.contentDocument?.querySelector('audio')?.pause();
    lesson.contentWindow?.speechSynthesis?.cancel();
    current=key;
    tabs.forEach((tab,i)=>{
      const panel=document.getElementById(keys[i]);
      panel.setAttribute('role','tabpanel');
      panel.setAttribute('aria-labelledby',tab.id);
      panel.hidden=i!==index;
      tab.tabIndex=i===index?0:-1;
      tab.setAttribute('aria-selected',String(i===index));
    });
    const child=document.querySelector('#'+key+' iframe[data-src]');
    if(child && !child.hasAttribute('src')){
      child.onload=()=>{
        const doc=child.contentDocument;
        const resize=()=>{child.style.height=Math.ceil(doc.querySelector('main').getBoundingClientRect().height+8)+'px';};
        const observer=new ResizeObserver(resize);
        observer.observe(doc.querySelector('main'));
        child.style.filter=document.body.classList.contains('hc')?'contrast(1.5)':'';
      };
      child.src=child.dataset.src;
    }
    if(key==='geo'){map.invalidateSize();if(!fitted){frame();fitted=true;}}
    if(key==='field')window.dispatchEvent(new Event('radar-view-open'));
  }
  function activate(index){
    if(location.hash!=='#'+fragments[index])history.pushState(null,'','#'+fragments[index]);
    select(index);
  }
  function route(){select(Math.max(0,fragments.indexOf(location.hash.slice(1))));}
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>activate(i);
    tab.onkeydown=e=>{
      const pos={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
      if(pos!==undefined){e.preventDefault();activate(pos);tabs[pos].focus();}
    };
  });
  function toMap(){activate(0);tabs[0].focus();tabs[0].scrollIntoView({block:'start'});}
  window.addEventListener('message',e=>{
    if(e.origin===location.origin&&e.source===document.querySelector('#gis iframe').contentWindow&&e.data==='open-map')toMap();
  });
  shoe.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>{const i=keys.indexOf(b.dataset.next);activate(i);tabs[i].focus();});
  document.getElementById('contrast').addEventListener('click',()=>{
    document.querySelectorAll('iframe[data-src]').forEach(f=>f.style.filter=document.body.classList.contains('hc')?'contrast(1.5)':'');
  });
  window.addEventListener('hashchange',route);
  route();
  const cards = [
    ['Park alanı','PARK','Park Alanı','Makette bir yeşil alan seçin ve park kartını bu noktayla eşleştirin.'],
    ['Okul alanı','OKUL','Okul Alanı','Makette okul yapısını bulun ve okul kartını yerleştirin.'],
    ['Hastane alanı','HASTANE','Hastane Alanı','Sağlık yapısını gösterin ve karttaki simgeyle eşleştirin.'],
    ['Otobüs durağı','DURAK','Otobüs Durağı','Ulaşım noktasını belirleyin ve durak kartını yerleştirin.'],
    ['Ticari alan','TİCARİ','Ticari Alan','Makette bir ticaret işlevi bulun ve ilgili kartı gösterin.']
  ];
  const menu = document.getElementById('card-choice');
  const sound = document.getElementById('card-sound');
  const img = document.getElementById('card-img');
  cards.forEach(([label],i) => menu.add(new Option(label,i)));
  function showCard() {
    const [label,file,record,desc] = cards[Number(menu.value)];
    img.src = '../'+encodeURIComponent(file)+'.png'; img.alt = label+' için özgün HOLO-VISION kartı';
    sound.pause(); sound.src = '../'+encodeURIComponent(record)+'.mp3';
    sound.setAttribute('aria-label',label+' sesli açıklaması');
    document.getElementById('card-desc').textContent = desc;
  }
  const gallery=menu.closest('details');
  const row=document.createElement('div');row.className='sound-cards';row.setAttribute('aria-label','Sesli proje kartları');
  const colors=['#c498ff','#ffa95d','#74ded8','#7bda96','#f7cc59'];
  cards.forEach(([name],i)=>{
    const b=document.createElement('button');b.type='button';b.style.setProperty('--card-color',colors[i]);b.textContent=name+' ♫';b.setAttribute('aria-label',name+' kartını aç ve dinle');
    b.onclick=()=>{gallery.open=true;menu.value=i;showCard();sound.play().catch(()=>{document.getElementById('card-desc').textContent+=' Dinlemek için oynat düğmesine dokunun.';});};
    row.append(b);
  });
  gallery.before(row);
  menu.onchange = showCard;
  const exhibit=document.createElement('section');exhibit.className='exhibit';
  exhibit.innerHTML='<h3>Özgün maketi 3B incele</h3><p>Tabla, işlev blokları, piyonlar ve kabartma plaka.</p><div class="model-stage"><img src="./maket-onizleme.webp" alt="Proje arşivinden PODHT maketinin kaynak görünümü"></div><div class="controls"><button id="load-model">3B maketi aç</button><a hidden id="save-model" download="Engelsiz-Kentler-Maket.glb">3B dosyayı indir</a></div><p id="model-status" role="status"></p>';
  gallery.after(exhibit);
  const modelButton=document.getElementById('load-model'),modelStatus=document.getElementById('model-status');
  modelButton.onclick=async()=>{
    modelButton.disabled=true;modelStatus.textContent='Özgün maket yükleniyor…';
    try{
      const res=await fetch('./maket.glb.gz');if(!res.ok)throw Error();
      const bytes=await res.arrayBuffer();
      const stream=new Uint8Array(bytes)[0]===31?new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')):new Blob([bytes]).stream();
      const url=URL.createObjectURL(await new Response(stream).blob());
      const link=document.getElementById('save-model');link.href=url;link.hidden=false;
      const renderer=await import('./model-canvas.js');
      await renderer.mount(exhibit.querySelector('.model-stage'));
      modelStatus.textContent='Maket hazır. Dokunarak veya yön tuşlarıyla döndürün. Kaydırıcıyla yakınlaştırın.';
      modelButton.hidden=true;
    }catch{modelStatus.textContent='3B görünüm yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.';modelButton.disabled=false;}
  };
  menu.closest('details').addEventListener('toggle', event => {if(event.target.open && !img.hasAttribute('src')) showCard(); if(!event.target.open)sound.pause();});
})();

import('./tur.js');
import('./cevre.js');
import('./fotograf.js');
import('./yardim.js');
document.querySelector('.hero .school')?.remove();
document.querySelector('#versions ul').insertAdjacentHTML('afterbegin','<li><strong>V14 · Bölüm yardımı ve mobil sekmeler</strong><p><a href="../risk-radarlari-v14/">Siteyi aç</a></p></li>');
import('./ilce.js');
import('./canli.js');
