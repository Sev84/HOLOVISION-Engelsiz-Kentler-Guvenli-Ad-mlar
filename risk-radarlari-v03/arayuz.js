(() => {
  const dialog = document.getElementById('workspace');
  const closeButton = document.getElementById('dismiss');
  const titles = {geo:'Harita ve veri ağı',model:'Maket etkinliği',field:'Kamera ve bina radarı'};
  let active, trigger, mapOpened = false;
  function openPanel(key, button) {
    active = key;
    trigger = button;
    Object.keys(titles).forEach(id => { document.getElementById(id).hidden = id !== key; });
    document.getElementById('workspace-title').textContent = titles[key];
    dialog.showModal();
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
  menu.onchange = showCard;
  menu.closest('details').addEventListener('toggle', event => {if(event.target.open && !img.hasAttribute('src')) showCard(); if(!event.target.open)sound.pause();});
})();
