const lesson=document.querySelector('#lesson');
const flow=document.createElement('article');
flow.id='afet-dersi';
flow.innerHTML=`
<div class="ders-track" aria-label="Eğitim sırası"><b>1 · Gözlem</b><b>2 · Simülasyon</b><b>3 · Doğrulama</b></div>
<section><small>1 / 3 · Gerçek fotoğraf · Kayaşehir örneği</small><h2>Binanın çevresini oku</h2><p>Bu örnekte Kayaşehir’deyiz. Fotoğrafta binayla ilişkisini incelemek istediğin öğeyi seç.</p>
<figure><img src="./pilot-hastane.webp" alt="Başakşehir Çam ve Sakura Şehir Hastanesinin dışarıdan görünüşü"><figcaption>Başakşehir Çam ve Sakura Şehir Hastanesi · Krnzysf, 2021 · <a href="https://commons.wikimedia.org/wiki/File:Cam-Sakura.jpg">Fotoğraf</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · WebP uyarlaması</figcaption></figure>
<div data-observe><button>Bina cephesi</button> <button>Açık zemin</button></div></section>
<section hidden><small>2 / 3 · Eğitim simülasyonu</small><h2>Bina kenarından uzaklaş</h2><p class="context"></p><p>Şemada kişi işaretini kaydır. İki konumda metreyi ve yayın rengini karşılaştır.</p>
<svg viewBox="0 0 480 160" role="img" aria-label="Örnek bina kenarından dışarıya uzanan renkli mesafe yayları"><defs><clipPath id="radarclip"><rect x="95" width="385" height="160"/></clipPath></defs><rect width="480" height="160" fill="#12232d"/><g clip-path="url(#radarclip)" fill="none" stroke-width="3"><circle cx="95" cy="80" r="72" stroke="#ff4f5d"/><circle cx="95" cy="80" r="144" stroke="#ff983a"/><circle cx="95" cy="80" r="216" stroke="#ffde52"/><circle cx="95" cy="80" r="288" stroke="#65dba5"/></g><rect x="10" y="37" width="85" height="86" rx="3" fill="#728495"/><text x="53" y="87" fill="white" text-anchor="middle">Bina</text><circle id="sim-person" cx="131" cy="80" r="9" fill="white" stroke="#101820" stroke-width="3"/></svg>
<label>Binaya mesafe <input id="ders-range" type="range" min="0" max="30" value="3"></label><output></output><p class="hint">Şema 12 m yüksekliğinde varsayımsal bir bina kullanır. Yaylar 6, 12, 18 ve 24 m’dedir. Bu değerler fotoğraftaki hastaneye ait ölçüm veya güvenli mesafe önerisi değildir.</p>
<button data-map disabled>3. adım · Haritada değerlendir →</button></section>
<section hidden><small>3 / 3 · Gerçek harita kaydı</small><h2>Toplanma alanını nasıl doğrularsın?</h2><p class="context"></p><div id="ders-map" aria-label="Fotoğraftaki hastanenin OpenStreetMap konumu"></div><p>İşaret fotoğraftaki hastanenin konumudur. Ailenle buluşacağın resmî toplanma alanını belirlemek için hangisini kullanırsın?</p><button data-answer="park">Haritadaki en yakın park</button> <button data-answer="resmi">AFAD’ın resmî alan sorgusu</button><p role="status" data-feedback></p><a hidden data-official href="https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama" rel="noopener" target="_blank">e-Devlet’te resmî sorgulamayı aç ↗</a><div hidden id="course-badge"><strong>✦ Afet Bilinci Rozeti</strong><p>100 / 100 puan · Gözlem, simülasyon ve doğrulama tamamlandı.</p><button id="badge-share">Eğitim noktasının ortak sayacına katıl</button><small>Yalnız örnek dersin noktası sayılır. Kişisel konum gerekmez.</small><p id="badge-share-status" role="status"></p></div></section>
<div class="ders-actions"><button data-back hidden>← Geri</button><button data-reset hidden>Yeniden başla</button></div>`;
lesson.prepend(flow);
const panels=[...flow.querySelectorAll(':scope > section')],range=flow.querySelector('input');
let stage=0,observation='',moved=false,map;
const el=s=>flow.querySelector(s);
function reading(){const m=Number(range.value);return m+' m · '+(['Kırmızı','Turuncu','Sarı','Yeşil','Yayların dışında'][Math.min(4,Math.floor(m/6))]);}
function draw(){el('output').textContent=reading();el('#sim-person').setAttribute('cx',95+Number(range.value)*12);}
function show(i,scroll=true){
 stage=i;panels.forEach((p,n)=>p.hidden=n!==i);flow.querySelectorAll('.ders-track b').forEach((tag,n)=>tag.toggleAttribute('data-current',i===n));
 el('[data-back]').hidden=!i;el('[data-reset]').hidden=i!==2;
 if(i===1)panels[i].querySelector('.context').textContent='Fotoğraftaki seçimin: '+observation+'. Şimdi modeldeki bina ile kişi arasındaki mesafeyi incele.';
 if(i===2){panels[i].querySelector('.context').textContent='Gözlemin: '+observation+'. Simülasyonda başlangıç 3 m, son konum '+reading()+'. Şimdi gerçek haritaya dön.';
 if(!map){const dataset=JSON.parse(document.querySelector('#dataset').textContent);const site=dataset.features.find(f=>f.properties.name.includes('Çam ve Sakura Şehir Hastanesi'));if(site){const [lon,lat]=site.geometry.coordinates;map=L.map('ders-map',{scrollWheelZoom:false}).setView([lat,lon],15);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap katkıda bulunanlar'}).addTo(map);L.circleMarker([lat,lon],{radius:8,color:'#ffaf71',fillOpacity:.9}).addTo(map).bindTooltip('Çam ve Sakura Şehir Hastanesi',{permanent:true,direction:'top'});}}map?.invalidateSize()}
 if(scroll){flow.tabIndex=-1;flow.focus({preventScroll:true});flow.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
}
function reset(){observation='';range.value=3;moved=false;el('[data-map]').disabled=true;el('[data-feedback]').textContent='';el('[data-official]').hidden=true;el('#course-badge').hidden=true;el('#badge-share-status').textContent='';draw();show(0)}
flow.querySelector('[data-observe]').onclick=e=>{const b=e.target.closest('button');if(b){observation=b.textContent;show(1)}};
range.oninput=()=>{moved=true;draw();el('[data-map]').disabled=false};el('[data-map]').onclick=()=>{if(moved)show(2)};
el('[data-back]').onclick=()=>show(Math.max(0,stage-1));el('[data-reset]').onclick=reset;
flow.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const ok=b.dataset.answer==='resmi';el('[data-feedback]').textContent=ok?'Üç adımı tamamladın. Resmî sorguda kendi adresin için gösterilen alanı inceleyebilirsin.':'Park işareti yerin kullanımını gösterir. Resmî statüyü hangi kaynaktan kontrol edebilirsin?';el('[data-official]').hidden=!ok;el('#course-badge').hidden=!ok;if(ok)window.dispatchEvent(new Event('rr-earned'))});
el('#badge-share').onclick=()=>window.dispatchEvent(new Event('rr-share'));draw();show(0,false);
export function startLesson(){document.querySelector('#lesson-button').click();reset()}
