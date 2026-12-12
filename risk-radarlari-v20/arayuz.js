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
