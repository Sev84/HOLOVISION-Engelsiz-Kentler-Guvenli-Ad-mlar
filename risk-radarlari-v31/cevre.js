const geo=document.querySelector('#geo');
const pilot=document.createElement('div');
pilot.append(...geo.childNodes);
const local=document.createElement('section');
local.hidden=true;
const controls=document.createElement('section');
controls.className='region-switch';
controls.innerHTML='<h2>Haritada hangi çevreyi keşfedelim?</h2><div class="controls"><button id="pilot-region" aria-pressed="true">Kayaşehir · Pilot alan</button><button id="my-region" aria-pressed="false">◎ Bulunduğum çevreyi göster</button></div><p class="hint">Kendi çevreniz için konum izni gerekir. Yaklaşık bölgeniz harita ve yakın yer sorgusu için OpenStreetMap ve Esri hizmetlerine iletilir.</p><p role="status" id="region-status"></p>';
local.innerHTML='<div class="controls"><label>Yer türü <select id="near-kind"><option value="">Tüm kayıtlar</option><option>Park</option><option>Okul</option><option>Sağlık</option><option>Ulaşım</option></select></label><label>Yer adı <input type="search" id="near-name" placeholder="Yakındaki bir yeri ara"></label><button id="near-reset">Çevreme odaklan</button><button id="near-retry">Verileri yenile</button></div><div class="layout"><section class="mapbox"><h2>Bulunduğum çevre</h2><div id="near-map" aria-label="Yakın çevrenin etkileşimli haritası"></div><p id="near-tiles" class="hint" role="status"></p></section><section class="results"><h2>Yakındaki yerler</h2><p id="near-count" role="status"></p><ol id="near-list"></ol></section></div><details><summary>Harita verisi nasıl okunur?</summary><p>Harita altlığı OpenStreetMap, yakın yer kayıtları Esri Dünya Coğrafi Kodlama Servisi tarafından sağlanır. Mesafeler yaklaşık merkezden kuş uçuşu hesaplanır. Yer kaydı tek başına erişilebilirlik, afet riski veya toplanma alanı onayı göstermez. Yükselti ve öğrenci gözlem katmanları Kayaşehir pilotunda incelenebilir.</p></details>';
geo.append(controls,pilot,local);
document.querySelector('.hero > p:last-of-type').textContent='Kayaşehir pilotunu keşfedin, kendi çevrenizi haritada inceleyin veya öğrenci maketiyle çalışın.';
pilot.querySelector('.mapbox h2').textContent='Kayaşehir · Pilot alan';
const get=id=>document.getElementById(id);
const status=get('region-status');
let ticket=0, center, nearby, markers, origin, rows=[], controller, loaded=false;
const colors={Park:'#4aa46c',Okul:'#e5b947',Sağlık:'#e25767',Ulaşım:'#916bd2'};
function switchMode(isLocal){
 pilot.hidden=isLocal;local.hidden=!isLocal;
 get('pilot-region').setAttribute('aria-pressed',String(!isLocal));get('my-region').setAttribute('aria-pressed',String(isLocal));
}
function pilotMode(){
 ++ticket;controller?.abort();switchMode(false);status.textContent='';map.invalidateSize();
}
get('pilot-region').onclick=pilotMode;
document.addEventListener('click',e=>{if(e.target.closest('#tour-start'))pilotMode()},true);
function draw(){
 const kind=get('near-kind').value,term=get('near-name').value.trim().toLocaleLowerCase('tr');
 const items=rows.filter(r=>(!kind||r.kind===kind)&&r.name.toLocaleLowerCase('tr').includes(term));
 markers.clearLayers();const list=get('near-list');list.replaceChildren();
 if(loaded)get('near-count').textContent=items.length+' eşleşen kayıt · Yaklaşık 1,5 km çevre';
 for(const item of items){
  const title=item.name+' · '+item.kind+' · '+item.distance+' m';
  const label=document.createElement('span');label.textContent=title;
  const marker=L.circleMarker(item.point,{radius:7,color:'#252a34',weight:2,fillColor:colors[item.kind],fillOpacity:.95}).bindPopup(label).addTo(markers);
  const li=document.createElement('li'),btn=document.createElement('button');btn.textContent=title;btn.onclick=()=>{nearby.setView(item.point,16);marker.openPopup();get('near-map').scrollIntoView({block:'center'})};li.append(btn);list.append(li);
 }
}
async function fetchPlaces(){
 controller?.abort();const req=new AbortController();controller=req;const timeout=setTimeout(()=>req.abort(),24000);
 const token=ticket;rows=[];loaded=false;draw();get('near-count').textContent='Esri yer kayıtları aranıyor…';
 try{
 const bounds=center.toBounds(3000);
 const source='https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates';
 const kinds=[['Park','Park'],['School','Okul'],['Hospital','Sağlık'],['Transportation','Ulaşım']];
 const groups=await Promise.allSettled(kinds.map(async ([category,kind])=>{
  const args=new URLSearchParams({f:'json',category,location:center.lng+','+center.lat,searchExtent:bounds.toBBoxString(),outFields:'PlaceName,Type',maxLocations:'25',outSR:'4326',forStorage:'false'});
  const res=await fetch(source+'?'+args,{signal:req.signal});if(!res.ok)throw Error();
  const data=await res.json();if(!Array.isArray(data.candidates))throw Error();
  return data.candidates.flatMap(v=>{
   if(!Number.isFinite(v.location?.x)||!Number.isFinite(v.location?.y))return [];
   const point=L.latLng(v.location.y,v.location.x),distance=Math.round(center.distanceTo(point));
   return distance<=1500?[{kind,point,distance,name:v.attributes?.PlaceName||v.address||kind}]:[];
  });
 }));
 if(token!==ticket||controller!==req)return;
 const successful=groups.filter(g=>g.status==='fulfilled');if(!successful.length)throw Error();
 rows=successful.flatMap(g=>g.value);
 if(successful.length<kinds.length)status.textContent='Bazı yer türlerine ulaşılamadı. Verileri yenileyebilirsiniz.';
 rows.sort((a,b)=>a.distance-b.distance);loaded=true;draw();
 }catch{if(token===ticket&&controller===req)get('near-count').textContent='Yakın yer kayıtları alınamadı. Yeniden denemek için Verileri yenile’ye dokunun.'}
 finally{clearTimeout(timeout)}
}
get('my-region').onclick=()=>{
 const token=++ticket;controller?.abort();status.textContent='Konumunuz bekleniyor…';
 if(!navigator.geolocation){status.textContent='Bu tarayıcı konumu desteklemiyor. Kayaşehir pilotunu açabilirsiniz.';return}
 navigator.geolocation.getCurrentPosition(pos=>{
 if(token!==ticket)return;
 center=L.latLng(+pos.coords.latitude.toFixed(2),+pos.coords.longitude.toFixed(2));switchMode(true);
 if(!nearby){nearby=L.map('near-map',{scrollWheelZoom:false});
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).on('tileerror',()=>get('near-tiles').textContent='Harita altlığı yüklenemedi.').on('tileload',()=>get('near-tiles').textContent='').addTo(nearby);markers=L.layerGroup().addTo(nearby)}
 nearby.invalidateSize();nearby.setView(center,15);if(origin)origin.remove();
 origin=L.circle(center,{radius:1500,color:'#df5969',weight:2,fillOpacity:.045}).bindTooltip('Yakın çevre sorgu alanı').addTo(nearby);
 status.textContent='Yaklaşık konumunuz merkez alındı. Kırmızı halka veri arama alanını gösterir.';fetchPlaces();
 },e=>{if(token===ticket)status.textContent=e.code===1?'Konum izni verilmedi. Kayaşehir pilotunu keşfedebilirsiniz.':'Konum alınamadı. Konum ayarlarınızı kontrol edip tekrar deneyebilirsiniz.'},{timeout:12000,maximumAge:60000,enableHighAccuracy:false});
};
get('near-kind').onchange=draw;get('near-name').oninput=draw;get('near-reset').onclick=()=>nearby.fitBounds(origin.getBounds());get('near-retry').onclick=fetchPlaces;
new ResizeObserver(()=>{if(!local.hidden && nearby)nearby.invalidateSize()}).observe(local);
const versions=document.querySelector('#versions ul');
versions.insertAdjacentHTML('afterbegin','<li><strong>V11 · Işıklı demo girişi</strong><p><a href="../risk-radarlari-v11/">Siteyi aç</a></p></li>');
