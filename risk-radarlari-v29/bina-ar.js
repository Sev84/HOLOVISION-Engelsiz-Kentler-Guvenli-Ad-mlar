import {phoneCamera} from './telefon-ar.js';
import {riskReading,footprintDistance,reporter} from './yakinlik.js';
// Horizontal map coordinates are east / south, in metres relative to the first vertex.
export function localPoint(lat,lon,origin){
 return [(lon-origin[1])*111195*Math.cos(origin[0]*Math.PI/180),(origin[0]-lat)*111195];
}
const rad=Math.PI/180;
export function cameraBearing(e){
 if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return null;
 const b=e.beta*rad,g=e.gamma*rad;
 if(Math.hypot(Math.sin(g),Math.sin(b)*Math.cos(g))<.5)return null;
 if(Number.isFinite(e.webkitCompassHeading)&&Math.abs(e.gamma)<12&&e.beta>40&&e.beta<140&&!(e.webkitCompassAccuracy>25||e.webkitCompassAccuracy<0))return e.webkitCompassHeading*rad;
 if(!e.absolute||!Number.isFinite(e.alpha))return null;
 const a=e.alpha*rad;
 return Math.atan2(-Math.cos(a)*Math.sin(g)-Math.sin(a)*Math.sin(b)*Math.cos(g),-Math.sin(a)*Math.sin(g)+Math.cos(a)*Math.sin(b)*Math.cos(g));
}
export function segmentDistance(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(a[0]+t*dx-x,a[1]+t*dz-z);
}
export function aimed(points,x,z,h,accuracy){
 // Closest intersection of the camera's horizontal viewing ray and the selected footprint.
 const dx=Math.sin(h),dz=-Math.cos(h);let nearest=Infinity,edge=Infinity;
 for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],vx=b[0]-a[0],vz=b[1]-a[1],det=dx*vz-dz*vx;
  edge=Math.min(edge,segmentDistance(x,z,a,b));if(Math.abs(det)<1e-8)continue;
  const ax=a[0]-x,az=a[1]-z,t=(ax*vz-az*vx)/det,u=(ax*dz-az*dx)/det;if(t>=0&&u>=0&&u<=1)nearest=Math.min(nearest,t)
 }return accuracy<=12&&edge>accuracy&&nearest<=120;
}
function ringSurface(T,points,height){
 const rings=[.5,1,1.5,2].map(v=>v*height),padding=rings[3]+2,x=points.map(p=>p[0]),z=points.map(p=>p[1]);
 const left=Math.min(...x)-padding,top=Math.min(...z)-padding,width=Math.max(...x)-left+padding,depth=Math.max(...z)-top+padding;
 const can=document.createElement('canvas'),s=Math.min(5,1536/Math.max(width,depth));can.width=Math.ceil(width*s);can.height=Math.ceil(depth*s);
 const ctx=can.getContext('2d');ctx.scale(s,s);ctx.translate(-left,-top);ctx.beginPath();points.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));ctx.closePath();ctx.lineJoin='round';
 const colors=['#f2434d','#ff972e','#fce245','#73dca1'];for(let i=3;i>=0;i--){ctx.globalCompositeOperation='source-over';ctx.strokeStyle=colors[i];ctx.lineWidth=rings[i]*2;ctx.stroke();ctx.globalCompositeOperation='destination-out';ctx.lineWidth=Math.max(.1,(rings[i]-Math.max(.4,height*.04))*2);ctx.stroke()}
 ctx.fill();const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide}));mesh.rotation.x=-Math.PI/2;mesh.position.set(left+width/2,.04,top+depth/2);return mesh
}
export function buildingAR(map,host){
 let selected=null,session=null,epoch=0,watch=null,heading=null,fix=null,supported=false,denial='';
 const markers=L.layerGroup().addTo(map);host.innerHTML='<h3>Seçili binanın radar yayları</h3><p class="target">Haritadan bir bina seçin.</p><button>Binaya doğrult · AR başlat</button><button class="phone" disabled>Telefon kamerasıyla doğrult</button><p class="state" role="status"></p>';
 const target=host.querySelector('.target'),btn=host.querySelector('button'),state=host.querySelector('.state');
 const msg=t=>{state.textContent=t};
 const phone=phoneCamera(host,localPoint,cameraBearing,aimed),phoneBtn=host.querySelector('.phone');
 phoneBtn.onclick=()=>{if(selected?.height){phone.start(selected)}};
 function availability(){
  btn.disabled=!!session;
  phoneBtn.hidden=!supported||!selected?.height;
  phoneBtn.disabled=!selected?.height||!!session;
  msg(!selected?'Başlamak için binayı haritadan veya bina listesinden seçin.':!selected.height?'Bu kayıtta yükseklik veya kat bilgisi eksik. Yayları görmek için başka bina seçin.':supported?'AR başlat veya telefon kamerasıyla doğrult.':'Başlat düğmesi telefonun arka kamerasını açar. Konum ve pusula eşleşince eğitim yayları görünür.');
 }
 availability();
 navigator.xr?.isSessionSupported?.('immersive-ar')?.then(ok=>{supported=ok;availability()}).catch(()=>{});
 function orient(e){const h=cameraBearing(e);if(h!==null)heading={h,at:Date.now()}}
 function clear(){phone.stop();epoch++;session?.end().catch(()=>{});selected=null;markers.clearLayers();target.textContent='Haritadan bir bina seçin.';availability()}
 btn.onclick=async()=>{
  if(session)return;
  if(!selected?.height){
   const list=document.getElementById('district-buildings'),details=list.closest('details');
   if(list.children.length&&!details.hidden){details.open=true;details.querySelector('summary').focus();details.scrollIntoView({block:'center'});}
   else{const pilot=document.getElementById('ar-pilot');pilot.focus();pilot.scrollIntoView({block:'center'});}
   msg(selected?'Yüksekliği veya kat sayısı kayıtlı başka bir bina seçin.':'Haritadan bina seçin veya “Pilot haritada bina seç” ile örnek bina listesini açın.');return;
  }
  if(!supported){phone.start(selected);return}
  phone.stop();const data=selected,id=++epoch;btn.disabled=true;
  const hud=document.createElement('section');hud.style.cssText='position:absolute;top:7%;left:4%;max-width:86%;background:#14212be8;color:white;padding:.7em;border-radius:.6em;font:16px system-ui';document.body.append(hud);hud.hidden=true;
  let xr=null,renderer,source,mesh,facade,cleaned=false,locked=false;const show=t=>{if(hud.textContent!==t)hud.textContent=t;msg(t)};
  function cleanup(){if(cleaned)return;window.speechSynthesis?.cancel();cleaned=true;if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;for(const type of ['deviceorientation','deviceorientationabsolute'])window.removeEventListener(type,orient);renderer?.setAnimationLoop(null);source?.cancel();facade?.geometry.dispose();facade?.material.dispose();mesh?.material.map.dispose();mesh?.material.dispose();mesh?.geometry.dispose();renderer?.dispose();hud.remove();if(session===xr)session=null;heading=fix=null;denial='';btn.disabled=false}
  try{
   const permission=typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission?DeviceOrientationEvent.requestPermission():Promise.resolve('granted');
   const pending=navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:hud}});const [cap,ori]=await Promise.all([pending,permission.catch(()=> 'denied')]);xr=cap;session=xr;xr.addEventListener('end',cleanup,{once:true});if(id!==epoch||ori!=='granted')throw Error('Yön izni alınamadı veya bina seçimi değişti.');
   if(!navigator.geolocation)throw Error('Konum desteği bulunamadı.');
   heading=fix=null;for(const type of ['deviceorientation','deviceorientationabsolute'])window.addEventListener(type,orient);
   watch=navigator.geolocation.watchPosition(p=>{fix=p;denial=''},e=>{fix=null;denial=e.code===1?'Konum izni verilmedi.':'Konum alınamadı.'},{enableHighAccuracy:true,maximumAge:0,timeout:15000});
   const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');if(cleaned)return;
   renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local');await renderer.xr.setSession(xr);
   const viewer=await xr.requestReferenceSpace('viewer');source=await xr.requestHitTestSource({space:viewer});const scene=new T.Scene(),camera=new T.PerspectiveCamera(),group=new T.Group();
   const pts=data.coords.map(([a,b])=>localPoint(a,b,data.coords[0]));mesh=ringSurface(T,pts,data.height);group.add(mesh);
   const vertices=[];for(let i=1;i<pts.length;i++){const [x,z]=pts[i],[a,b]=pts[i-1];vertices.push(x,0,z,x,data.height,z,a,data.height,b,x,data.height,z)}
   const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));facade=new T.LineSegments(shape,new T.LineBasicMaterial({color:0xffdd86}));group.add(facade);scene.add(group);group.visible=false;hud.hidden=false;
   const report=reporter(show);let lastRead=0;let alignedSince=null;renderer.setAnimationLoop((time,frame)=>{if(!frame)return;const space=renderer.xr.getReferenceSpace(),pose=frame.getViewerPose(space);
    if(!pose){group.visible=false;alignedSince=null;return}if(!locked){
     const hit=frame.getHitTestResults(source)[0]?.getPose(space);let reason='';
     if(!fix||Date.now()-fix.timestamp>15000)reason=denial||'Güncel GPS konumu bekleniyor.';
     else if(fix.coords.accuracy>12)reason='GPS belirsizliği yüksek: ±'+Math.round(fix.coords.accuracy)+' m.';
     else if(!heading||Date.now()-heading.at>2500)reason='Mutlak pusula yönü bekleniyor. Telefonu cepheye doğru dik tutun.';
     else if(!hit||hit.transform.matrix[5]<.93||pose.transform.position.y-hit.transform.position.y<.35)reason='Cephe önündeki yatay zemini kadraja alın.';
     else{const [x,z]=localPoint(fix.coords.latitude,fix.coords.longitude,data.coords[0]),h=heading.h;
      if(!aimed(pts,x,z,h,fix.coords.accuracy))reason='Seçili binanın yönü veya konumu eşleşmedi.';
      else if(alignedSince===null||(time-alignedSince)<800){if(alignedSince===null)alignedSince=time;show('Yön ile zemin eşleşiyor…')}
      else{const m=pose.transform.matrix,yaw=h-Math.atan2(-m[8],m[10]),cs=Math.cos(yaw),sn=Math.sin(yaw);group.rotation.y=yaw;group.position.set(m[12]-cs*x-sn*z,hit.transform.position.y,m[14]+sn*x-cs*z);locked=true;show(data.name+' · yaklaşık GPS hizası ±'+Math.ceil(fix.coords.accuracy)+' m · eğitim yayları')}
     }if(reason){alignedSince=null;show(reason)}
    }if(locked&&time-lastRead>500){lastRead=time;if(!fix||Date.now()-fix.timestamp>15000||fix.coords.accuracy>12){show('Güncel ve yeterli GPS konumu bekleniyor.');group.visible=false;renderer.render(scene,camera);return}const [x,z]=localPoint(fix.coords.latitude,fix.coords.longitude,data.coords[0]);report(riskReading(footprintDistance(x,z,pts),data.height,fix.coords.accuracy))}group.visible=locked;renderer.render(scene,camera)
   })
  }catch(e){if(xr)await xr.end().catch(()=>{});cleanup();if(id!==epoch)return;phoneBtn.hidden=false;phoneBtn.disabled=false;msg((e.name==='NotAllowedError'?'AR izni verilmedi.':'Bu cihazda AR oturumu açılamadı.')+' Telefon kamerasıyla doğrult seçeneğini deneyin.');phoneBtn.focus()}
 };
 return {clear,select(coords,name,tags){clear();const heightText=String(tags.height||'').trim().match(/^(\d+(?:\.\d+)?)\s*m?$/i),floors=Number(tags['building:levels']),measured=heightText?Number(heightText[1]):0;
 const height=measured>0?measured:Number.isFinite(floors)&&floors>0?floors*3:0;selected={coords,name,height};target.textContent=name+' · '+(height?height+' m '+(measured?'OSM yükseklik etiketi':'tahmin, kat başına 3 m'):'yükseklik bilinmiyor')+(height?' · Yaylar '+[.5,1,1.5,2].map(k=>(height*k).toLocaleString('tr-TR')).join(' / ')+' m (eğitim modeli)':'');L.polygon(coords,{color:'#ffdb70',weight:4,fillOpacity:.07,interactive:false}).addTo(markers);availability();host.scrollIntoView({block:'nearest'})}}
}
