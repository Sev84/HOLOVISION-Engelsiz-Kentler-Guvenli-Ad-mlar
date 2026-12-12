import {groundAR} from './zemin-ar.js';
export function groundRadar(map, panel) {
  const places=[
    ['Park alanı','#39cc97','./iz-park.mp3'],['Otobüs durağı','#55aeff','./iz-durak.mp3'],
    ['Sosyal alan','#ffe26c','./sosyal-alan.mp3'],['Hastane','#fa6969','./iz-hastane.mp3']
  ];
  const colors=['#f35a61','#ff9b48','#f1d55b','#73ce98'];
  const names=['Kırmızı','Turuncu','Sarı','Yeşil'];
  const traces=L.layerGroup().addTo(map), marks=L.layerGroup().addTo(map);
  let outline=[],anchor,west,levels=4,point=null,strokes=[],audio=null,selected=null,mode='mesafe',buildings=[];
  panel.id='zemin';
  panel.innerHTML='<h2>Risk radarları · Aile buluşma oyunu</h2><p>Kişi işaretini kaydırın. Bina çevresindeki her yay geçişinde riskmetrenin rengini, mesafeyi ve ayakkabının sesli geri bildirimini izleyin.</p><div class="controls"><button data-mode="iz" aria-pressed="true">Renkli izler</button><button data-mode="mesafe" aria-pressed="false">Binaya yaklaşma</button><button id="ground-audio" aria-pressed="true">Ses açık</button></div><div id="ground-palette" class="controls"></div><div id="ground-distance" hidden><label>Örnek bina <select id="ground-building"></select></label> <label>Kişiyi binadan aile noktasına taşı <input type="range" id="ground-range" min="0" max="35" step="0.5" value="5"></label><p>Şeritler bina dış çizgisinden ölçülür. Bu oyunda referans sınır tahmini yüksekliğin 1,5 katıdır. Yükseklik için kat başına 3 m varsayılır. Yaylar bina kenarından 0,5H, H, 1,5H ve 2H uzaklıkta çizilir. Bina yaşı doğrulanmadığı için hesaba katılmaz. Haritaya dokunarak başka bir deneme noktası seçebilirsiniz.</p></div><div id="radar-meter" style="border-inline-start:8px solid #8898aa;padding:.6rem;font-weight:bold">Riskmetre · Eğitim</div><button id="radar-camera">Kamerada yayları göster</button><button hidden id="ground-xr">Zemine AR yaylarını yerleştir</button><div id="radar-camera-panel" hidden style="position:relative;max-width:540px;overflow:hidden"><video muted playsinline autoplay style="width:100%;display:block"></video><canvas width="540" height="260" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></canvas></div><small id="camera-note" role="status"></small><p id="ground-label" role="status"></p><small>İzler ve sesler masa başı eğitim yerleşimidir. Gerçek toplanma alanı ve güvenli bina mesafesi bu katmandan belirlenemez.</small><details><summary>Proje posterindeki özgün renk–ses eskizi</summary><img src="./zemin-eskizi.webp" alt="El çiziminde kırmızı hastane, sarı sosyal alan, mavi durak ve yeşil park için ayrı sesler gösteriliyor" style="max-width:100%;height:auto"></details>';
  const find=id=>panel.querySelector('#'+id);
  const label=find('ground-label'),slider=find('ground-range'),select=find('ground-building'),sound=find('ground-audio');
  function stop(){audio?.pause();window.speechSynthesis?.cancel()}
  function say(text,file){stop();if(sound.getAttribute('aria-pressed')!=='true')return;
    const speak=()=>{if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(text);u.lang='tr-TR';speechSynthesis.speak(u)}};
    if(file){audio=new Audio(file.startsWith('./')?file:'../'+file);audio.play().catch(speak)}else speak()
  }
  sound.onclick=()=>{stop();const on=sound.getAttribute('aria-pressed')!=='true';sound.setAttribute('aria-pressed',String(on));sound.textContent=on?'Ses açık':'Ses kapalı'};
  let walkTimer,walkStep=-1;
  function endWalk(){clearInterval(walkTimer);walkStep=-1;walk.textContent='İzler üzerinde yürü · benzetim'}
  function trace(i){const [name,,file]=places[i];label.textContent='Örnek zemin izi · '+name;say(name,file)}
  places.forEach(([name,color],i)=>{const b=document.createElement('button');b.textContent=['◆ ','● ','▲ ','✚ '][i]+name;b.style.borderBottom='5px solid '+color;b.onclick=()=>{endWalk();trace(i)};find('ground-palette').append(b)});
  const walk=document.createElement('button');walk.textContent='İzler üzerinde yürü · benzetim';find('ground-palette').append(walk);
  walk.onclick=async()=>{if(walkStep>=0){endWalk();stop();return}await ready;if(!selected)choose();if(!selected)return;
    walkStep=0;walk.textContent='Yürüyüşü durdur';const [wx,wy]=xy(west);let last=-1;
    function move(){const t=walkStep/10;const nearest=Math.round(t);
      marks.clearLayers();L.circleMarker(ll(wx-14,wy+(t-1.5)*11),{radius:6,color:'#101820',fillColor:'white',fillOpacity:1,interactive:false}).addTo(marks);
      if(Math.abs(t-nearest)<0.11 && nearest!==last){last=nearest;trace(nearest)}
      if(++walkStep>30)endWalk()
    }move();walkTimer=setInterval(move,280)
  };
  function ll(x,y){return L.latLng(anchor.lat+y/111195,anchor.lng+x/(111195*Math.cos(anchor.lat*Math.PI/180)))}
  function xy(p){return [(p.lng-anchor.lng)*111195*Math.cos(anchor.lat*Math.PI/180),(p.lat-anchor.lat)*111195]}
  function distance(p){const [x,y]=xy(p);let closest=Infinity,inside=false;
    for(let i=1;i<outline.length;i++){const [a,b]=xy(outline[i-1]),[c,d]=xy(outline[i]);const dx=c-a,dy=d-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));closest=Math.min(closest,Math.hypot(x-a-t*dx,y-b-t*dy));
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
    }return inside?0:closest
  }
  let previousBand=null,family=null,media=null,cameraPending=false,cameraEpoch=0;
  const meter=find('radar-meter'),cameraPanel=find('radar-camera-panel');
  const video=cameraPanel.querySelector('video'),canvas=cameraPanel.querySelector('canvas');
  function drawOverlay(band){const ctx=canvas.getContext('2d');ctx.clearRect(0,0,540,260);
    for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(270,140,65+57*i,20+18*i,0,0,2*Math.PI);ctx.strokeStyle=colors[i];ctx.lineWidth=i===band?8:3;ctx.stroke()}
    ctx.fillStyle='#101824';ctx.fillRect(0,222,540,38);ctx.font='17px sans-serif';ctx.fillStyle='white';ctx.fillText('Eğitim katmanı · '+meter.textContent,10,246,515)
  }
  function closeCamera(){cameraEpoch++;media?.getTracks().forEach(t=>t.stop());media=null;video.srcObject=null;cameraPanel.hidden=true;find('radar-camera').textContent='Kamerada yayları göster'}
  find('radar-camera').onclick=async()=>{if(media){closeCamera();return}if(cameraPending)return;cameraPending=true;const epoch=++cameraEpoch;
    try{const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});if(epoch!==cameraEpoch){stream.getTracks().forEach(t=>t.stop());return}media=stream;video.srcObject=media;await video.play();cameraPanel.hidden=false;find('radar-camera').textContent='Kamerayı kapat';find('camera-note').textContent=' Ekran üstü benzetim. Gerçek zemine hizalama ve bina tanıma saha doğrulaması gerektirir.';drawOverlay(previousBand)}
    catch{closeCamera();find('camera-note').textContent=' Kamera açılamadı. Haritada devam edebilirsiniz.'}finally{cameraPending=false}
  };document.addEventListener('visibilitychange',()=>{if(document.hidden)closeCamera()});
  const xr=find('ground-xr');let xrCapable=false;
  navigator.xr?.isSessionSupported('immersive-ar').then(ok=>{xrCapable=ok;xr.hidden=!ok||mode!=='mesafe'}).catch(()=>{});
  xr.onclick=async()=>{closeCamera();try{await groundAR(xr,()=>previousBand,find('camera-note'))}catch{find('camera-note').textContent=' AR zemin algılama başlatılamadı. Kamera önizlemesi kullanılabilir.'}};
  function setPoint(p,voice){point=p;marks.clearLayers();const d=distance(p),h=levels*3,limit=h*1.5,band=Math.min(3,Math.floor((d+0.00001)/(h/2)));
    const gap=Math.abs(d-limit),toFamily=p.distanceTo(family),fmt=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:1});
    const position=gap<0.05?'Örnek sınırdasınız.':d<limit?'Örnek sınırın içindesiniz. Sınıra '+fmt(gap)+' metre.':'Örnek sınırın '+fmt(gap)+' metre dışındasınız.';
    const msg=names[band]+' yay. '+position+' Aile buluşma noktasına kuş uçuşu '+fmt(toFamily)+' metre.';
    L.circleMarker(p,{radius:7,weight:3,color:'#141821',fillColor:colors[band],fillOpacity:1,interactive:false}).addTo(marks);
    meter.style.borderColor=colors[band];meter.textContent=names[band]+' · '+(toFamily<1?'Örnek aile noktasına ulaştınız':'Bina kenarı '+fmt(d)+' m');
    label.textContent=msg+' '+levels+' kat × 3 m = '+h+' m tahmini yükseklik. Örnek sınır '+fmt(limit)+' m. Yapım yılı: bilgi yok.';
    if(voice&&(previousBand!==band||toFamily<1))say(msg);previousBand=band;drawOverlay(band)
  }
  function scale(){if(!strokes.length)return;const c=map.latLngToContainerPoint(anchor),mpp=anchor.distanceTo(map.containerPointToLatLng(c.add([1,0])));strokes.forEach(([line,meters])=>line.setStyle({weight:2*meters/mpp}))}
  function render(){endWalk();traces.clearLayers();marks.clearLayers();strokes=[];if(!selected)return;
    if(mode==='iz'){
      const [wx,wy]=xy(west);places.forEach(([name,color],i)=>{const x=wx-14,y=wy+(i-1.5)*11;
        const line=L.polyline([ll(x-6,y),ll(x+6,y)],{color,weight:10,opacity:1,bubblingMouseEvents:false}).addTo(traces);
        line.bindTooltip(['◆ ','● ','▲ ','✚ '][i]+name,{direction:'right'});line.on('click',()=>{endWalk();trace(i)})});
      label.textContent='Posterdeki renk–ses eşleşmeleri · Dört örnek izden birini seçin.';
    }else{
      for(let i=3;i>=0;i--){const line=L.polygon(outline,{color:colors[i],opacity:.93,fill:false,interactive:false,lineJoin:'round'}).addTo(traces);strokes.push([line,levels*3*(i+1)/2])}
      L.polygon(outline,{color:'#263447',weight:1,fillColor:'#34465a',fillOpacity:1,interactive:false}).addTo(traces);scale();
      const [x,y]=xy(west);family=ll(x-Number(slider.max),y);L.circleMarker(family,{radius:8,color:'#142230',fillColor:'#59beff',fillOpacity:1}).bindTooltip('Aile buluşma noktası · oyun',{permanent:true,direction:'top'}).addTo(traces);setPoint(ll(x-Number(slider.value),y),false);
    }
  }
  map.on('zoomend',scale);
  function setBuilding(coords,level,name,source){
    if(!coords.length||!Number.isFinite(level)||level<=0)return false;
    selected={name,source};levels=level;outline=coords.map(p=>L.latLng(p));if(!outline[0].equals(outline.at(-1)))outline.push(outline[0]);
    anchor=L.latLngBounds(outline).getCenter();west=outline.reduce((a,b)=>a.lng<b.lng?a:b);
    slider.max=Math.ceil(level*7.5);slider.value=Math.min(5,Number(slider.max));render();
    const bounds=L.latLngBounds(outline);for(const [x,y] of [[-Math.max(45,level*8),-Math.max(45,level*6)],[45,Math.max(45,level*6)]]){const w=xy(west);bounds.extend(ll(w[0]+x,w[1]+y))}map.fitBounds(bounds,{maxZoom:19,padding:[12,12]});scale();return true
  }
  function switchMode(v){mode=v;xr.hidden=!xrCapable||v!=='mesafe';meter.hidden=find('radar-camera').hidden=v!=='mesafe';if(v!=='mesafe')closeCamera();panel.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===v)));find('ground-distance').hidden=v!=='mesafe';find('ground-palette').hidden=v!=='iz';stop();render()}
  panel.querySelectorAll('[data-mode]').forEach(b=>b.onclick=async()=>{await ready;if(!selected)choose();switchMode(b.dataset.mode)});
  slider.oninput=()=>{if(selected){const [x,y]=xy(west);setPoint(ll(x-Number(slider.value),y),true)}};slider.onchange=()=>say(label.textContent);
  function choose(){const row=buildings[select.selectedIndex];if(row)setBuilding(row.shape.map(([x,y])=>[y,x]),Number(row.levels),row.name,'OSM kat etiketi')}
  select.onchange=choose;
  switchMode('mesafe');
  const ready=fetch('./buildings.json').then(r=>r.json()).then(rows=>{buildings=[3,4,15].map(n=>rows.find(r=>Number(r.levels)===n)).filter(Boolean);
    buildings.forEach(r=>select.add(new Option((r.name||'OSM '+r.id)+' · '+r.levels+' kat')));select.selectedIndex=Math.min(1,buildings.length-1);
  }).catch(()=>{label.textContent='Pilot bina kayıtları açılamadı.'});
  return {async start(){await ready;choose();switchMode('mesafe');panel.scrollIntoView({block:'start'})},reset(){endWalk();selected=null;traces.clearLayers();marks.clearLayers();strokes=[];stop();label.textContent='Pilot örneği açın veya kat etiketi olan bir bina seçin.'},
    pick(p){if(mode==='mesafe'&&selected){setPoint(p,true);return true}return false},
    building(coords,level,name){if(!/^\d+(?:\.\d+)?$/.test(level||''))return;const option=new Option(name+' · '+level+' kat');select.add(option);buildings.push({shape:coords.map(([y,x])=>[x,y]),levels:level,name});select.selectedIndex=select.length-1;switchMode('mesafe');setBuilding(coords,Number(level),name,'OSM kat etiketi')}
  }
}
