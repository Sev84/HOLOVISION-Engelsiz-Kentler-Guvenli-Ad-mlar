import {contours,colors,footprintDistance,riskReading,reporter} from './yakinlik.js';
export function phoneCamera(host,localPoint,bearing,aimed){
 const box=document.createElement('section');box.hidden=true;
 box.innerHTML='<div style="position:relative;max-width:620px"><video muted playsinline autoplay style="display:block;width:100%;height:auto"></video><canvas style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></canvas></div><p role="status"></p><button>Kamerayı kapat</button>';host.append(box);
 const video=box.querySelector('video'),canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d'),status=box.querySelector('p');
 let timer,watch,stream,generation=0,orientation;
 function stop(){generation++;cancelAnimationFrame(timer);if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;
 if(orientation)for(const n of ['deviceorientation','deviceorientationabsolute'])window.removeEventListener(n,orientation);orientation=null;window.speechSynthesis?.cancel();box.hidden=true}
 box.querySelector('button').onclick=stop;document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {stop,async start(data){stop();const token=generation;box.hidden=false;status.textContent='Kamera ve konum izinleri bekleniyor.';
 let fix,angle,stamp=0,denial='',lastDraw=0;const pts=data.coords.map(([lat,lon])=>localPoint(lat,lon,data.coords[0])),rings=contours(pts,data.height);
 const report=reporter(t=>{status.textContent=t+' Yaklaşık GPS/pusula izdüşümü.'});
 try{
 if(!navigator.mediaDevices?.getUserMedia)throw Error('Kamera bu tarayıcıda kullanılamıyor. Siteyi telefonunuzun tarayıcısında HTTPS üzerinden açın.');
 if(!navigator.geolocation)throw Error('Tarayıcı konum bilgisini desteklemiyor.');
 const prm=window.DeviceOrientationEvent?.requestPermission?window.DeviceOrientationEvent.requestPermission().catch(()=> 'denied'):Promise.resolve('granted');
 const pending=navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});const cam=await pending;if(token!==generation){cam.getTracks().forEach(t=>t.stop());return}stream=cam;video.srcObject=cam;await video.play();if(token!==generation)return;if(await prm!=='granted')throw Error('Pusula izni gerekli.');
 if(token!==generation)return;orientation=e=>{const h=bearing(e);if(h===null)return;angle={h,pitch:Math.asin(Math.max(-1,Math.min(1,-Math.cos(e.beta*Math.PI/180)*Math.cos(e.gamma*Math.PI/180)))),roll:e.gamma*Math.PI/180};stamp=Date.now()};
 for(const n of ['deviceorientation','deviceorientationabsolute'])window.addEventListener(n,orientation);
 watch=navigator.geolocation.watchPosition(p=>{fix=p;denial=''},e=>{fix=null;denial=e.code===1?'Konum iznini açın.':'Konum sinyali bekleniyor.'},{enableHighAccuracy:true,timeout:12000,maximumAge:0});
 function draw(time){if(token!==generation)return;timer=requestAnimationFrame(draw);if(time-lastDraw<180)return;lastDraw=time;
 const W=video.videoWidth||640,H=video.videoHeight||480;if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}ctx.clearRect(0,0,W,H);
 if(!fix||Date.now()-fix.timestamp>15000){status.textContent=denial||'Güncel GPS konumu bekleniyor.';return}
 const acc=fix.coords.accuracy;if(!Number.isFinite(acc)||acc>12){status.textContent='GPS belirsizliği yüksek. ±'+Math.ceil(acc)+' m.';return}
 if(!angle||Date.now()-stamp>4000||Math.abs(angle.roll)>.65||Math.abs(screen.orientation?.angle||0)%180!==0){status.textContent='Telefonu dikey tutup kamerayı cepheye doğrultun. Mutlak pusula yönü gerekli.';return}
 const [x,z]=localPoint(fix.coords.latitude,fix.coords.longitude,data.coords[0]);if(!aimed(pts,x,z,angle.h,acc)){status.textContent='Seçilen binayı ortalayın. Yön veya yakınlık henüz eşleşmedi.';return}
 // Approximate pinhole projection; camera intrinsics and optical ground tracking are not available here.
 const f=.5*Math.min(W,H)/Math.tan(Math.PI/6),sh=Math.sin(angle.h),ch=Math.cos(angle.h),sp=Math.sin(angle.pitch),cp=Math.cos(angle.pitch),cr=Math.cos(angle.roll),sr=Math.sin(angle.roll);
 function project([X,Z],y){const dx=X-x,dz=Z-z,right=dx*ch+dz*sh,fw=dx*sh-dz*ch,up=y-1.55,depth=fw*cp+up*sp;if(depth<.35)return null;const vert=up*cp-fw*sp;return [W/2+f*(right*cr+vert*sr)/depth,H/2-f*(vert*cr-right*sr)/depth]}
 function segment(a,b){if(a&&b){ctx.moveTo(...a);ctx.lineTo(...b)}}
 rings.forEach((segments,i)=>{ctx.beginPath();for(const [a,b] of segments)segment(project(a,0),project(b,0));ctx.strokeStyle=colors[i];ctx.lineWidth=Math.max(4,W/150);ctx.stroke()});
 ctx.beginPath();for(let i=1;i<pts.length;i++){segment(project(pts[i-1],data.height),project(pts[i],data.height));segment(project(pts[i],0),project(pts[i],data.height))}ctx.strokeStyle='#ffe09a';ctx.lineWidth=2;ctx.stroke();
 report(riskReading(footprintDistance(x,z,pts),data.height,acc))}
 timer=requestAnimationFrame(draw)
 }catch(e){if(token!==generation)return;stop();box.hidden=false;status.textContent=e.name==='NotAllowedError'?'Kamera veya sensör izni kapalı. Tarayıcı izinlerini kontrol edin.':e.name==='NotFoundError'?'Cihazda kullanılabilir kamera bulunamadı.':e.name==='NotReadableError'?'Kamera kullanılamıyor. Kamerayı kullanan diğer uygulamaları kapatıp tekrar deneyin.':e.message||'Kamera açılamadı.'}
 }}
}
