(() => {
  const el = id => document.getElementById(id);
  const places = new Map(dataset.features.map(f => [f.id,f]));
  const names = Object.fromEntries(Array.from(el('observed').options,o=>[o.value,o.textContent]));
  const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
  const dayMs = 86400000, prefix = 'rr-observation-v1:';
  const records = new Map();
  let selected, terrain, failed = false, terrainLayer;
  const contourLayer = L.layerGroup().addTo(map);
  let curves = [];
  const xml = t => String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const keyOf = r => [r.place,r.kind,r.date].join('|');
  function valid(r) {
    if(!r || !places.has(r.place) || !Object.hasOwn(names,r.kind) || !/^\d{4}-\d{2}-\d{2}$/.test(r.date))return false;
    const d = new Date(r.date+'T00:00:00Z');
    return Number.isFinite(+d) && d.toISOString().startsWith(r.date) && r.date<=today();
  }
  function loadRecords(){
    records.clear();
    for(let i=0;i<localStorage.length;i++) {
      const key=localStorage.key(i);
      if(!key?.startsWith(prefix))continue;
      try {const r=JSON.parse(localStorage.getItem(key));if(valid(r))records.set(keyOf(r),r);}catch{}
    }
  }
  function save(input) {
    const r={place:input.place,kind:input.kind,date:input.date},key=keyOf(r);
    if(records.has(key))return false;
    localStorage.setItem(prefix+key,JSON.stringify(r));records.set(key,r);return true;
  }
  function download(file,content,type) {
    const a=document.createElement('a'), url=URL.createObjectURL(new Blob([content],{type}));
    a.href=url;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function describe() {
    if(!selected)return;
    const place=places.get(selected);
    el('node-panel').hidden=false;el('node-title').textContent=place.properties.name;
    el('node-info').textContent=categories[place.properties.kind][0]+' · OpenStreetMap '+place.id;
    const p=L.latLng(...place.geometry.coordinates.slice().reverse());
    const near=[...places.values()].filter(f=>f.id!==selected).map(f=>[f,Math.round(p.distanceTo(f.geometry.coordinates.slice().reverse()))]).sort((a,b)=>a[1]-b[1]).slice(0,3);
    el('nearby').textContent='Yakın kayıtlar (kuş uçuşu): '+near.map(([f,m])=>f.properties.name+' · '+m+' m').join(' / ');
    el('node-log').replaceChildren();
    for(const r of [...records.values()].filter(r=>r.place===selected).sort((a,b)=>b.date.localeCompare(a.date))) {
      const li=document.createElement('li');li.textContent=r.date+' · '+names[r.kind]+' · kullanıcı gözlemi';el('node-log').append(li);
    }
  }
  // Marching triangles on a fixed metric grid. A unique place contributes at most one kernel.
  function densityLines(points) {
    if(points.length<3)return [];
    const lon0=28.756,lat0=41.102,mx=111320*Math.cos(lat0*Math.PI/180),my=111320;
    const pos=points.map(([lon,lat])=>[(lon-lon0)*mx,(lat-lat0)*my]);
    const step=35, nx=76, ny=62, sigma=160;
    const grid=Array.from({length:ny},(_,j)=>Array.from({length:nx},(_,i)=>{
      const x=i*step,y=j*step;
      const value=pos.reduce((sum,[a,b])=>sum+Math.exp(-((x-a)**2+(y-b)**2)/(2*sigma**2)),0);
      return [lon0+x/mx,lat0+y/my,value];
    }));
    const lines=[];
    for(const level of [.5,1,2]) {
      const segments=[];
      for(let j=1;j<ny;j++)for(let i=1;i<nx;i++){
        const a=grid[j-1][i-1],b=grid[j-1][i],c=grid[j][i],d=grid[j][i-1];
        for(const tri of [[a,b,c],[a,c,d]]) {
          const ends=[];
          for(let k=0;k<3;k++){
            const u=tri[k],v=tri[(k+1)%3];
            if((u[2]>=level)===(v[2]>=level))continue;
            const t=(level-u[2])/(v[2]-u[2]);
            ends.push([u[0]+t*(v[0]-u[0]),u[1]+t*(v[1]-u[1])]);
          }
          if(ends.length===2)segments.push(ends);
        }
      }
      if(segments.length)lines.push({level,segments});
    }
    return lines;
  }
  function draw() {
    const cutoff=new Date(Date.parse(today()+'T00:00:00Z')-29*dayMs).toISOString().slice(0,10);
    const sightings=el('measure').value==='seen';
    const unique=new Set([...records.values()].filter(r=>(sightings ? r.kind==='seen' : r.kind!=='seen')&&r.date>=cutoff).map(r=>r.place));
    curves=densityLines([...unique].map(id=>places.get(id).geometry.coordinates));
    contourLayer.clearLayers();
    if(el('density').checked)for(const {level,segments} of curves) {
      L.polyline(segments.map(line=>line.map(([lon,lat])=>[lat,lon])),{color:sightings?'#00685b':'#661789',weight:level+1.4,dashArray:'6 4',interactive:false}).addTo(contourLayer);
    }
    if(terrainLayer){if(el('heights').checked)terrainLayer.addTo(map);else terrainLayer.remove();}
    el('layer-state').textContent=(el('heights').checked?(terrain?'Yükselti eğrileri açık. ':failed?'Yükselti dosyası açılamadı. ':'Yükselti yükleniyor. '):'')+
      (el('density').checked?(unique.size<3?'Seçilen katmanda eğri için 3 farklı nokta gerekir ('+unique.size+'/3).':unique.size+' ayrı noktanın gözlem yoğunluğu gösteriliyor.'):'');
    describe();
  }
  window.addEventListener('radar-node',e=>{if(places.has(e.detail)){selected=e.detail;el('note-status').textContent='';describe();}});
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix)){try{loadRecords();draw();}catch{}}});
  try{loadRecords();}catch{}
  el('note-add').onclick=()=>{
    if(!selected)return;
    try{
      const added=save({place:selected,kind:el('observed').value,date:today()});
      el('measure').value=el('observed').value==='seen'?'seen':'barrier';
      el('note-status').textContent=added?'Gözlem bu cihaza kaydedildi.':'Bu yer, gün ve gözlem türü zaten kayıtlı.';draw();
    }catch{el('note-status').textContent='Tarayıcı kayda izin vermedi.';}
  };
  el('heights').onchange=el('density').onchange=el('measure').onchange=draw;
  el('export-notes').onclick=()=>{
    const features=[...records.values()].map(r=>({type:'Feature',properties:r,geometry:places.get(r.place).geometry}));
    download('Kayasehir-gozlemleri.geojson',JSON.stringify({type:'FeatureCollection',schema:'rr-observation-v1',features}), 'application/geo+json');
  };
  el('import-notes').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      if(file.size>2000000)throw Error();
      const data=JSON.parse(await file.text());
      if(data.schema!=='rr-observation-v1'||data.type!=='FeatureCollection'||!Array.isArray(data.features)||data.features.length>5000)throw Error();
      const entries=data.features.map(f=>f.properties);if(!entries.every(valid))throw Error();
      const added=entries.filter(save).length;
      el('exchange-msg').textContent=added+' gözlem eklendi, '+(entries.length-added)+' yinelenen kayıt atlandı.';
    }catch{el('exchange-msg').textContent='İçe aktarma tamamlanamadı. Risk Radarları gözlem dosyasını ve cihaz depolamasını kontrol edin.';}
    e.target.value='';draw();
  };
  el('export-kml').onclick=()=>{
    const mark=(title,geom)=>'<Placemark><name>'+xml(title)+'</name>'+geom+'</Placemark>';
    const line=pts=>'<LineString><tessellate>1</tessellate><coordinates>'+pts.map(p=>p.join(',')).join(' ')+'</coordinates></LineString>';
    const folder=(name,marks)=>'<Folder><name>'+xml(name)+'</name>'+marks.join('')+'</Folder>';
    const parts=[folder('Kayaşehir yerleri · © OpenStreetMap',Array.from(places.values(),f=>mark(f.properties.name,'<Point><coordinates>'+f.geometry.coordinates.join(',')+'</coordinates></Point>')))];
    if(el('heights').checked&&terrain)parts.push(folder('Yükselti · Mapzen Terrain Tiles',terrain.features.map(f=>mark(f.properties.m+' m','<MultiGeometry>'+f.geometry.coordinates.map(line).join('')+'</MultiGeometry>'))));
    if(el('density').checked&&curves.length)parts.push(folder(el('measure').value==='seen'?'Kart görülme yoğunluğu':'Engel gözlemi yoğunluğu',curves.map(c=>mark('Yoğunluk '+c.level,'<MultiGeometry>'+c.segments.map(line).join('')+'</MultiGeometry>'))));
    download('Kayasehir-Risk-Radarlari.kml','<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Engelsiz Risk Radarları</name>'+parts.join('')+'</Document></kml>','application/vnd.google-earth.kml+xml');
  };
  draw();
  fetch('./yukselti.geojson').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
    terrain=data;
    terrainLayer=L.geoJSON(data,{style:f=>({color:'#975918',weight:f.properties.m%50===0?2.1:1.1,opacity:.83}),onEachFeature:(f,l)=>l.bindTooltip(f.properties.m+' m')});
    draw();
  }).catch(()=>{failed=true;draw();});
})();
