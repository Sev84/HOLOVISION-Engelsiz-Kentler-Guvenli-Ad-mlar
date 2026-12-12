'use strict';
(() => {
 const by=id=>document.getElementById(id);
 const bounds=[28.758,41.104,28.785,41.119], demo=[28.7770,41.1115];
 let origin=demo, gps=false, accuracy=null, heading=90, buildings=[], target=null, stream=null, watch=null, generation=0, pin=null;
 const radians=Math.PI/180;
 const meters=([x,y])=>[(x-origin[0])*111320*Math.cos(origin[1]*radians),(y-origin[1])*111320];
 const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
 function project(){
  const direction=[Math.sin(heading*radians),Math.cos(heading*radians)];
  let best=null;
  for(const b of buildings){
   const poly=b.shape.map(meters);
   if(!poly.some(v=>Math.hypot(...v)<500))continue;
   let inside=false;
   for(let i=1;i<poly.length;i++){
    const a=poly[i-1],n=poly[i];
    if((a[1]>0)!==(n[1]>0)&&0<(n[0]-a[0])*(-a[1])/(n[1]-a[1])+a[0])inside=!inside;
   }
   if(inside)continue;
   for(let i=1;i<poly.length;i++){
    const a=poly[i-1],edge=[poly[i][0]-a[0],poly[i][1]-a[1]],den=cross(direction,edge);
    if(Math.abs(den)<0.00001)continue;
    const t=cross(a,edge)/den, u=cross(a,direction)/den;
    if(t>=1&&t<=350&&u>=0&&u<=1&&(!best||t<best.distance))best={b,distance:t,poly};
   }
  }
  return best;
 }
 function draw(){
  if(by('field').hidden)return;
  const c=by('wire'),w=c.width=c.clientWidth,h=c.height=c.clientHeight,ctx=c.getContext('2d');
  target=project();const b=target?.b; const name=b?.name||('Bina '+(b?.id||''));
  by('deg').textContent=Math.round(heading)+'°'; by('bearing').value=Math.round(heading)%360;
  by('gpsState').textContent=gps?'GPS açık · bildirilen doğruluk ±'+Math.round(accuracy)+' m':'Önizleme · Kayaşehir örnek noktası';
  by('lensLabel').textContent=target?name+' · yaklaşık '+Math.round(target.distance)+' m':'Bu yönde 350 m içinde eşleşen bina kaydı yok';
  by('match').textContent=b?('Harita adayı · '+name+' · '+(b.levels?'OSM kat etiketi: '+b.levels:'Kat bilgisi kayıtta bulunmuyor')):'Yönü değiştirerek çevredeki bina izlerini tarayın.';
  by('buildingLink').hidden=!b;if(!b)return;by('buildingLink').href='https://www.openstreetmap.org/way/'+b.id;
  const a=heading*radians, n=Number(b.levels),height=Number.isFinite(n)&&n>0?Math.min(n,80)*3:0;
  function point(v,z){const depth=v[0]*Math.sin(a)+v[1]*Math.cos(a);if(depth<1)return null;const lateral=v[0]*Math.cos(a)-v[1]*Math.sin(a);return [w/2+lateral*w*.72/depth,h*.54+(1.6-z)*w*.72/depth];}
  function line(a,b){if(a&&b){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}}
  ctx.strokeStyle='#75ffde';ctx.lineWidth=2;for(let i=1;i<target.poly.length;i++){const p=target.poly[i-1],q=target.poly[i];line(point(p,0),point(q,0));if(height){line(point(p,height),point(q,height));line(point(p,0),point(p,height));}}
 }
 const status=s=>by('sensorMsg').textContent=s;
 function orientation(e){
  const absolute=e.webkitCompassHeading;
  if(Number.isFinite(absolute)&&absolute>=0)heading=absolute;
  else if((e.absolute||e.type==='deviceorientationabsolute')&&Number.isFinite(e.alpha))heading=(360-e.alpha)%360;
  else return;
  heading=(heading+(screen.orientation?.angle||0)+360)%360;draw();
 }
 function stop(){
  window.dispatchEvent(new Event("risk-radar-stop"));generation++;if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;
  stream?.getTracks().forEach(t=>t.stop());stream=null;by('video').srcObject=null;
  window.removeEventListener('deviceorientationabsolute',orientation);window.removeEventListener('deviceorientation',orientation);
  if(pin){pin.remove();pin=null;}gps=false;origin=demo;accuracy=null;by('vrBox').replaceChildren();by('vrBox').hidden=true;draw();
 }
 function tabField(open){
  by('field').hidden=!open;by('field-button').setAttribute('aria-pressed',String(open));
  if(open){by('model').hidden=true;by('geo').hidden=true;for(const id of ['geo-button','model-button'])by(id).setAttribute('aria-pressed','false');draw();}
  else stop();
 }
 for(const id of ['geo-button','model-button'])by(id).addEventListener('click',()=>tabField(false));
 by('field-button').onclick=()=>tabField(true);
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 by('bearing').oninput=e=>{heading=+e.target.value;draw();};
 by('stop').onclick=()=>{stop();status('Sensörler kapatıldı.');};
 by('loc').onclick=()=>{
  if(watch!==null)return;
  if(!navigator.geolocation){status('Bu tarayıcı konumu desteklemiyor.');return;}
  const token=generation;status('Konum izni bekleniyor…');
  watch=navigator.geolocation.watchPosition(pos=>{if(token!==generation)return;gps=true;origin=[pos.coords.longitude,pos.coords.latitude];accuracy=pos.coords.accuracy;
   if(pin)pin.remove();pin=L.circleMarker([...origin].reverse(),{radius:8,color:'#622cc4',fillOpacity:.9}).addTo(map).bindTooltip('Bu cihaz');
   const outside=origin[0]<bounds[0]||origin[0]>bounds[2]||origin[1]<bounds[1]||origin[1]>bounds[3];
   status(outside?'Konum seçili Kayaşehir veri alanının dışında.':accuracy>35?'GPS belirsizliği yüksek. Harita eşleşmesi yaklaşık.':'Konum alındı. Kamerayı veya pusulayı açabilirsiniz.');draw();
  },()=>{if(token!==generation)return;if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;status('GPS verisi alınamadı. İzin ve konum ayarlarını kontrol edin.');},{enableHighAccuracy:true,timeout:15000,maximumAge:5000});
 };
 by('camera').onclick=async()=>{
  if(stream)return;const token=generation;
  try{const got=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});if(token!==generation){got.getTracks().forEach(t=>t.stop());return;}
   stream=got;by('video').srcObject=got;await by('video').play();status('Kamera açık. Görüntü cihazda kalır.');}
  catch{status('Kamera açılamadı. Tarayıcı iznini kontrol edin veya yön sürgüsünü kullanın.');}
 };
 by('compass').onclick=async()=>{
  const token=generation;try{if(!window.DeviceOrientationEvent)throw Error();if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error();
   if(token!==generation)return;window.addEventListener('deviceorientation',orientation);window.addEventListener('deviceorientationabsolute',orientation);status('Mutlak yön verisi bekleniyor. Veri gelmezse yön sürgüsünü kullanın.');}catch{status('Pusula kullanılamıyor. Bakış yönünü sürgüyle seçin.');}
 };
 async function load(){
  try{const r=await fetch('buildings.json');if(!r.ok)throw Error();buildings=await r.json();by('syncState').textContent=buildings.length+' bina izi · 12 Aralık 2026 arşivi';draw();}catch{by('syncState').textContent='Bina arşivi açılamadı. OSM yenilemeyi deneyin.';}
 }
 by('sync').onclick=async()=>{
  by('sync').disabled=true;try{
   const url='https://api.openstreetmap.org/api/0.6/map?bbox='+bounds.join(',');
   const r=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error();
   const xml=new DOMParser().parseFromString(await r.text(),'application/xml');
   const nodes=new Map(Array.from(xml.querySelectorAll('node'),n=>[n.id,[+n.getAttribute('lon'),+n.getAttribute('lat')]]));
   const next=[];for(const way of xml.querySelectorAll('way')){const tags=Object.fromEntries(Array.from(way.querySelectorAll('tag'),t=>[t.getAttribute('k'),t.getAttribute('v')]));
    if(!tags.building||tags.building==='no')continue;const shape=Array.from(way.querySelectorAll('nd'),n=>nodes.get(n.getAttribute('ref')));
    if(shape.length<4||shape.some(p=>!p)||shape[0]!==shape.at(-1))continue;next.push({id:way.id,name:tags.name||'',levels:tags['building:levels']||null,shape});}
   if(!next.length)throw Error();buildings=next;by('syncState').textContent='OSM’den yenilendi · '+next.length+' bina · '+new Date().toLocaleString('tr-TR');draw();
  }catch{by('syncState').textContent='OSM yanıt vermedi. Mevcut '+buildings.length+' kaydı kullanabilirsiniz.';}finally{by('sync').disabled=false;}
 };
 by('quakes').onclick=async()=>{
  by('quakes').disabled=true;by('quakeState').textContent='USGS kataloğu okunuyor…';
  try{const params=new URLSearchParams({format:'geojson',starttime:new Date(Date.now()-30*86400000).toISOString().slice(0,10),minlatitude:39.5,maxlatitude:42,minlongitude:26,maxlongitude:31,limit:10,orderby:'time',eventtype:'earthquake'});
   const r=await fetch('https://earthquake.usgs.gov/fdsnws/event/1/query?'+params,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error();const data=await r.json();by('events').replaceChildren();
   for(const f of data.features){const item=document.createElement('li'),a=document.createElement('a');a.textContent='M '+(f.properties.mag??'—')+' · '+(f.properties.place||'Katalog olayı')+' · '+new Date(f.properties.time).toLocaleString('tr-TR');a.href='https://earthquake.usgs.gov/earthquakes/eventpage/'+encodeURIComponent(f.id);item.append(a);by('events').append(item);}
   by('quakeState').textContent=data.features.length+' kayıt · sorgu '+new Date().toLocaleString('tr-TR');
  }catch{by('quakeState').textContent='USGS sorgusu tamamlanamadı. AFAD bağlantısı kullanılabilir.';}finally{by('quakes').disabled=false;}
 };
 by('vr').onclick=()=>{
  const box=by('vrBox');if(!box.hidden){box.hidden=true;box.replaceChildren();return;}
  const sorted=buildings.map(b=>({b,m:meters(b.shape[0])})).sort((a,b)=>Math.hypot(...a.m)-Math.hypot(...b.m)).slice(0,35);
  if(!sorted.length||Math.hypot(...sorted[0].m)>600){status('3B görünüm için Kayaşehir arşivinde bir konum gerekli.');return;}
  const iframe=document.createElement('iframe');iframe.title='Yakındaki bina izlerinin üç boyutlu görünümü';iframe.allow='xr-spatial-tracking; fullscreen';iframe.allowFullscreen=true;iframe.src='vr.html';iframe.onload=()=>iframe.contentWindow.postMessage({type:'risk-buildings',items:sorted.map(({b})=>({shape:b.shape.map(meters),levels:b.levels}))},location.origin);box.replaceChildren(iframe);box.hidden=false;
 };
 let visits=1;try{visits=Number(localStorage.getItem('rr-opens')||0)+1;localStorage.setItem('rr-opens',visits);}catch{}
 by('usage').textContent='Bu tarayıcıda sayfanın açılma sayısı: '+visits+'.';
 by('firebaseState').textContent='Çevredeki anonim katılımcı sayısı için Firebase bağlantısı henüz etkin değil.';
 import('./presence.js').then(m=>m.setupPresence(()=>gps && origin[0]>=bounds[0] && origin[0]<=bounds[2] && origin[1]>=bounds[1] && origin[1]<=bounds[3])).catch(()=>{by('firebaseState').textContent='Firebase yapılandırması kullanılamıyor.';});
 load();window.addEventListener('resize',draw);
})();
