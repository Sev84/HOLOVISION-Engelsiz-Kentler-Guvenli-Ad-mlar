(() => {
  const dialog = document.getElementById('workspace');
  const closeButton = document.getElementById('dismiss');
  const titles = {geo:'Harita ve veri ağı',model:'Maket etkinliği',field:'Kamera ve bina radarı'};
  titles.shoe = 'Akıllı ayakkabı';
  const toolsMenu = document.querySelector('.chooser nav');
  const shoeButton = document.createElement('button');
  shoeButton.id='shoe-button'; shoeButton.className='tool tile-shoe';
  shoeButton.setAttribute('aria-haspopup','dialog');shoeButton.setAttribute('aria-controls','workspace');
  const shoeIcon='<svg viewBox="0 0 80 50" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M5 32 10 10l9 7 8-3 6-8 13 13 10 6 15 4q5 1 4 9H5zM5 38q28 5 70 0M33 13l-5 6m11-1-5 6m11-2-5 6"/></svg>';
  shoeButton.innerHTML='<span class="tool-icon">'+shoeIcon+'</span><span class="tile-copy"><strong>Akıllı ayakkabı</strong><small>Ses ve titreşimle yönlendirmeyi deneyin.</small></span>';
  toolsMenu.insertBefore(shoeButton,document.getElementById('field-button'));
  const shoe=document.createElement('section');shoe.id='shoe';shoe.hidden=true;shoe.className='classroom shoe-demo';
  shoe.innerHTML='<div class="shoe-drawing">'+shoeIcon+'</div><h3>Ayakkabı nasıl uyarır?</h3><p>Engelsiz Kentler’de geliştirilen ayakkabının ses ve titreşim mantığını bir maket senaryosuyla deneyin.</p><button id="shoe-try">Maket engelini canlandır</button><p role="status" id="shoe-status"></p><p class="hint">Şematik eğitim gösterimi. Telefonun kamerası gerçek bir engel sensörü olarak kullanılmaz.</p><div class="controls"><button data-next="field">Kamera radarına geç</button><button data-next="geo">Haritaya geç</button></div>';
  dialog.querySelector('.workspace-body').append(shoe);
  document.getElementById('shoe-try').onclick=()=>{
    const msg='Maket senaryosunda önünüzde bir engel var.';
    const buzz=navigator.vibrate?.([120,80,120]);
    document.getElementById('shoe-status').textContent=msg+(buzz?' Titreşim istendi.':'');
    if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(msg);u.lang='tr-TR';speechSynthesis.speak(u);}
  };
  shoe.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>openPanel(b.dataset.next,trigger));
  let active, trigger, mapOpened = false;
  function openPanel(key, button) {
    active = key;
    trigger = button;
    Object.keys(titles).forEach(id => { document.getElementById(id).hidden = id !== key; });
    document.getElementById('workspace-title').textContent = titles[key];
    if(!dialog.open) dialog.showModal();
    document.body.classList.add('panel-open');
    dialog.scrollTop = 0;
    closeButton.focus({preventScroll:true});
    if (key === 'geo') {
      map.invalidateSize();
      if (!mapOpened) {frame();mapOpened = true;}
    }
    if (key === 'field') window.dispatchEvent(new Event('radar-view-open'));
  }
  for (const key of Object.keys(titles)) {
    const button = document.getElementById(key+'-button');
    button.onclick = () => openPanel(key,button);
  }
  const start = document.getElementById('start-map');
  start.onclick = () => openPanel('geo',start);
  closeButton.onclick = () => dialog.close();
  dialog.addEventListener('load', event => {
    const frame = event.target;
    if (!(frame instanceof HTMLIFrameElement) || frame.parentElement?.id !== 'vrBox') return;
    frame.contentDocument.addEventListener('keydown', key => {
      if (key.key === 'Escape' && dialog.open && !frame.contentDocument.fullscreenElement) {
        key.preventDefault();
        dialog.close();
      }
    });
  },true);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (active === 'field') window.dispatchEvent(new Event('radar-view-close'));
    document.getElementById('card-sound').pause();
    window.speechSynthesis?.cancel();
    document.body.classList.remove('panel-open');
    trigger?.focus({preventScroll:true});
  });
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

const lessonLink=document.createElement('a');
lessonLink.href='./egitim-kiti.html';lessonLink.className='kit-launch';
lessonLink.innerHTML='<strong>Öğrenci afet eğitimi</strong><span>Özgün kitle dört adımı tamamla →</span>';
document.querySelector('.chooser nav').before(lessonLink);
const fieldLink=document.createElement('a');
fieldLink.className='kit-launch';
fieldLink.href='./saha-cbs.html';
fieldLink.innerHTML='<strong>Saha ve CBS</strong><span>Kayaşehir, ArcGIS ve Copernicus →</span>';
lessonLink.after(fieldLink);
if(location.hash==='#saha')document.getElementById('geo-button').click();
