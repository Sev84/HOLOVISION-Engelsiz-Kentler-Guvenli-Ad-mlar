(() => {
  const views=[
    ['Sunum paftası','sunum-modeli','2023 · INNOVA-TEAM · Yöntem sunumu, slayt 8'],
    ['Üstten','ust','Şekil 6 · Ayakkabıya takılan modülün üst görünüşü'],
    ['Yandan','yan','Şekil 6 · Ayakkabı tabanı ve okuyucunun yandan görünüşü'],
    ['Perspektif','perspektif','Şekil 7 · Ayakkabı modülünün perspektifi'],
    ['Levhada kullanım','levha','Şekil 7 · Zemindeki toplanma işareti ve okuyucunun çalışma detayı']
  ];
  const controls=document.querySelector('#shoe-views');
  for(const [label,file,caption] of views){
    const b=document.createElement('button');
    b.textContent=label;b.id='view-'+file;b.setAttribute('aria-pressed',String(file==='sunum-modeli'));
    b.onclick=()=>{for(const item of controls.children)item.setAttribute('aria-pressed',String(item===b));
      const img=document.querySelector('#shoe-view');img.src='./'+file+'.webp';img.alt=caption;
      document.querySelector('#shoe-caption').textContent=caption;
    };controls.append(b);
  }
  const shoe=document.createElement('section');shoe.id='shoe';shoe.hidden=true;shoe.className='classroom';
  shoe.innerHTML='<h2>Toplanma levhasını tanı</h2><img src="./levha.webp" alt="Özgün çalışma detayında ayakkabı ve zemin levhası" style="width:min(100%,350px)"><p>2023 tasarımında ayakkabıdaki RFID okuyucu zemin levhasının etiketini tanıdığında kayıtlı alan bilgisinin seslendirilmesi öngörülür. İki örnek etiketten birini seçin.</p><div class="controls"><button id="shoe-try">Kayıtlı etiketi okut</button><button id="shoe-miss">Tanımsız etiketi okut</button></div><p id="shoe-status" role="status"></p>';
  const lesson=document.createElement('details');
  lesson.innerHTML='<summary>Toplanma levhası ve Güvenli Adım etkinliği</summary><p>2023 tarihli INNOVA-TEAM tasarımında ayakkabıdaki RFID okuyucu, levhadaki etiketi tanıyınca sesli bilgi veriyordu. Bu masa başı etkinliğinde aynı fikri maket üzerinde inceleyin.</p><p>Maket üzerinde üç gözlem noktası seçin. Metre değerleri senaryo etiketidir. Gerçek binalar için güvenli yaklaşma mesafesi belirlemez.</p><div class="live-row"></div><p role="status"></p>';
  const prompts=['Levhanın yerini makette göster. Üzerinde hangi işareti görüyorsun?','Levha ile arandaki görüş çizgisini izle. Görüşü kesen bir maket parçası var mı?','Kartın sesli bilgisini arkadaşına aktar. Toplanma alanını hangi resmî kaynaktan doğrularsın?'];
  [2,4,6].forEach((distance,index)=>{const button=document.createElement('button');button.textContent=distance+' m';button.onclick=()=>{lesson.querySelector('[role=status]').textContent=prompts[index]};lesson.querySelector('.live-row').append(button)});
  shoe.append(lesson);
  document.querySelector('.workspace-body').append(shoe);
  function signal(matched){
    const msg=matched?'Yeşil ışık · Etiket eşleşti. Örnek sesli bilgi: Acil toplanma alanı levhası.':'Kırmızı ışık · Etiket tanınmadı. Kayıtlı alan bilgisi yok.';
    document.querySelector('#shoe-status').textContent=msg;
    window.speechSynthesis?.cancel();
    if(matched && window.speechSynthesis){const u=new SpeechSynthesisUtterance(msg);u.lang='tr-TR';speechSynthesis.speak(u);}
  }
  document.querySelector('#shoe-try').onclick=()=>signal(true);
  document.querySelector('#shoe-miss').onclick=()=>signal(false);
  const tabs = [...document.querySelectorAll('#tabs button')];
  const keys = tabs.map(tab=>tab.getAttribute('aria-controls'));
  const fragments=['harita','maket','kamera','ayakkabi','egitim','saha','surumler'];
  let current, fitted=false;
  function select(index) {
    const key=keys[index];
    if(current===key)return;
    if(current==='field')window.dispatchEvent(new Event('radar-view-close'));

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
})();

import('./tur.js');
import('./cevre.js');
import('./fotograf.js');
import('./yardim.js');
document.querySelector('.hero .school')?.remove();
document.querySelector('#versions ul').insertAdjacentHTML('afterbegin','<li><strong>V14 · Bölüm yardımı ve mobil sekmeler</strong><p><a href="../risk-radarlari-v14/">Siteyi aç</a></p></li>');
import('./ilce.js');
import('./canli.js');

;(()=>{
const panel=document.createElement('div'); panel.id='sesli-zemin';
panel.innerHTML=`<h2>Sesli zemin</h2><p>Bir yüzeye dokun. Parmağını kaldırmadan diğerine kaydır ve değişen sesi dinle.</p>
<div class="zemin-yuzeyler" aria-label="Dört sesli yüzey">
<button class="zemin-tusu" style="--c:#68cf9d" data-file="iz-park.mp3"><span aria-hidden="true">◆</span>Park alanı</button>
<button class="zemin-tusu" style="--c:#79bdf2" data-file="iz-durak.mp3"><span aria-hidden="true">●</span>Otobüs durağı</button>
<button class="zemin-tusu" style="--c:#ffdb70" data-file="sosyal-alan.mp3"><span aria-hidden="true">▲</span>Sosyal alan</button>
<button class="zemin-tusu" style="--c:#ff8d89" data-file="iz-hastane.mp3"><span aria-hidden="true">✚</span>Hastane</button></div>
<div class="row"><output data-durum aria-live="polite">Bir yüzey seçin.</output><button class="switch" data-ses aria-pressed="true">Ses açık</button></div>
<details><summary>Ayakkabıyla fiziksel zeminde kullanım</summary><p>Dört yüzeyli bir temas düzeneği bilgisayara USB klavye olarak bağlanabiliyorsa girişlerini park için 1, durak için 2, sosyal alan için 3 ve hastane için 4 olarak eşleyin. Bu sayfa açıkken ayakkabıyla dokunulan levhanın gönderdiği tuş ilgili kaydı çalar. Her yeni temas bir tuşa basma ve bırakma olayı üretmelidir.</p><p class="muted">Fiziksel levhalar henüz sahada denenmedi. Ekranda parmakla kullanırken ek donanım gerekmez. Renkler proje posterindeki yer türlerini gösterir.</p></details>`;
document.querySelector('#lesson').prepend(panel);
const css=document.createElement('style');
css.textContent='#sesli-zemin{margin-bottom:1rem}#sesli-zemin .zemin-yuzeyler{display:grid;grid-template-columns:1fr 1fr;gap:.55rem;touch-action:none;user-select:none}#sesli-zemin .zemin-tusu{display:flex;align-items:center;gap:.55rem;min-height:60px;border-inline-start:6px solid var(--c);font:inherit;font-weight:650}#sesli-zemin .zemin-tusu span{color:var(--c)}#sesli-zemin .zemin-tusu.active{outline:2px solid var(--c);outline-offset:-4px}#sesli-zemin .row{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin:.75rem 0}';
document.head.append(css);

const grid=panel.querySelector('.zemin-yuzeyler'),tiles=[...grid.children],statusBox=panel.querySelector('[data-durum]'),toggle=panel.querySelector('[data-ses]');
const tracks=tiles.map(tile=>{const a=new Audio('./'+tile.dataset.file);a.preload='auto';return a});
let sound=true,pointer=null,last=null,playing=null,seq=0;
function stop(){seq++;if(playing){playing.pause();playing=null}window.speechSynthesis?.cancel()}
function activate(tile){if(!tile)return;stop();tiles.forEach(b=>b.classList.toggle('active',b===tile));const name=tile.lastChild.textContent.trim();statusBox.textContent=name;if(!sound)return;const audio=tracks[tiles.indexOf(tile)],token=seq;playing=audio;audio.currentTime=0;audio.play().catch(()=>{if(seq!==token)return;if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(name);u.lang='tr-TR';speechSynthesis.speak(u)}else statusBox.textContent=name+' · Ses açılamadı.'})}
function hit(e){const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.zemin-tusu');if(el!==last){last=el;activate(el)}}
grid.onpointerdown=e=>{if(pointer!==null||e.button!==0)return;pointer=e.pointerId;grid.setPointerCapture(pointer);hit(e)};
grid.onpointermove=e=>{if(e.pointerId===pointer)hit(e)};
function release(e){if(e.pointerId===pointer){pointer=null;last=null}}
grid.onpointerup=grid.onpointercancel=grid.onlostpointercapture=release;
grid.onclick=e=>{if(e.detail===0)activate(e.target.closest('.zemin-tusu'))};
document.addEventListener('keydown',e=>{if(document.querySelector('#lesson').hidden||e.target.closest('input,textarea,select,[contenteditable=true]')||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;const n=['1','2','3','4'].indexOf(e.key);if(n>=0){e.preventDefault();activate(tiles[n])}});
toggle.onclick=()=>{sound=!sound;stop();toggle.textContent=sound?'Ses açık':'Ses kapalı';toggle.setAttribute('aria-pressed',String(sound))};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();last=null;pointer=null}});

new MutationObserver(()=>{if(panel.parentElement.hidden){stop();pointer=null;last=null}}).observe(panel.parentElement,{attributes:true,attributeFilter:['hidden']});
})();

;(() => {
  const hero = document.querySelector('.hero');
  const launch = document.createElement('button');
  launch.textContent = '▶ Rehberi izle';
  launch.className = 'rr-guide-launch';
  hero.append(launch);
  const intro = document.createElement('dialog');
  intro.id = 'rr-guide-intro';
  intro.setAttribute('aria-labelledby','rr-guide-title');
  intro.innerHTML = '<div class="guide-cover"><img src="./rehber-kapak.jpg" alt="Risk Radarları uygulamasında sesli zemin"><img class="guide-logo" src="../logo111111.png" alt="HOLO-VISION"></div><div class="guide-body"><h2 id="rr-guide-title">Risk Radarları kullanım rehberi</h2><p>Yüzeyin sesini dinle, öğrenci görevlerini çöz ve haritada çevreni incele.</p><button data-start>Adım adım başla →</button> <button data-close>Siteyi keşfet</button><details><summary>▶ Sesli zeminin kullanım videosu</summary><video controls playsinline preload="none" aria-label="Sesli zemin ekran kaydı" src="./zemin-kullanimi.mp4"></video><small>Ekran kaydı sessizdir. Etkinlikte yüzeye dokunduğunda o alanın sesi çalar.</small></details></div>';
  const bar = document.createElement('aside');
  bar.id = 'rr-steps';
  bar.hidden = true;
  bar.innerHTML = '<strong role="status"></strong><div><button data-next></button> <button data-end>Rehberi kapat</button></div>';
  document.body.append(intro,bar);
  const css = document.createElement('style');
  css.textContent = '.rr-guide-launch{margin:.55rem .35rem .55rem 0}#rr-guide-intro{padding:0;border:1px solid #576575;border-radius:18px;color:#fafafa;background:#151e28;width:min(410px,92vw);max-height:88dvh;overflow:auto}#rr-guide-intro::backdrop{background:#070d17bd;backdrop-filter:blur(6px)}.guide-cover{position:relative;height:115px;overflow:hidden;border-bottom:2px solid #ec545c}.guide-cover img:first-child{width:100%;height:100%;object-fit:cover;object-position:center 42%;opacity:.58}.guide-cover .guide-logo{position:absolute;left:18px;bottom:12px;width:64px;height:64px;object-fit:contain;background:#141b24;border-radius:12px}.guide-body{padding:16px 20px}.guide-body h2{margin:0}.guide-body details{margin-top:.8rem}.guide-body video{display:block;width:100%;max-height:38vh;margin:.5rem 0}#rr-steps{position:fixed;z-index:1600;bottom:max(8px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(95vw,560px);background:#172330;color:white;border:1px solid #cf795f;border-radius:12px;padding:.6rem .8rem;box-shadow:0 4px 20px #0009}#rr-steps strong{display:block;margin-bottom:.3rem}body.rr-guiding{padding-bottom:8rem}#rr-steps[hidden]{display:none}';
  document.head.append(css);
  const steps = [
    ['lesson-button','#sesli-zemin','Sesli zemin','Öğrenci görevlerine geç →'],
    ['lesson-button','#lesson iframe','Öğrenci görevleri','Haritaya geç →'],
    ['geo-button','#map','Çevre haritası','Rehberi bitir']
  ];
  let current = -1;
  function finish() {
    current = -1;
    bar.hidden = true;
    document.body.classList.remove('rr-guiding');
  }
  function advance() {
    if (current+1 >= steps.length) { finish(); launch.focus(); return; }
    const [tab,selector,title,label] = steps[++current];
    document.getElementById(tab).click();
    const target = document.querySelector(selector);
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
    document.body.classList.add('rr-guiding');
    bar.hidden = false;
    bar.querySelector('strong').textContent = (current+1)+' / '+steps.length+' · '+title;
    bar.querySelector('[data-next]').textContent = label;
  }
  function openIntro(){finish(); if(!intro.open)intro.showModal();}
  launch.onclick = openIntro;
  intro.querySelector('[data-close]').onclick = ()=>intro.close();
  intro.querySelector('[data-start]').onclick = ()=>{intro.close();advance()};
  intro.onclose = ()=>intro.querySelector('video').pause();
  bar.querySelector('[data-next]').onclick = advance;
  bar.querySelector('[data-end]').onclick = ()=>{finish();launch.focus()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && current>=0){finish();launch.focus()}});
  document.querySelector('#tabs').addEventListener('click',e=>{if(e.isTrusted && e.target.closest('button'))finish()});
  if(!location.hash){try{if(!sessionStorage.getItem('rr28-guide')){openIntro();sessionStorage.setItem('rr28-guide','1')}}catch{openIntro()}}
})();
