// Small offline viewer for the static GLB exported with this lesson.
async function readScene(){
  const response=await fetch('./risk-sahnesi.glb');if(!response.ok)throw Error();
  const data=await response.arrayBuffer(),view=new DataView(data),length=view.getUint32(12,true);
  const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,length)));
  function values(index){const a=gltf.accessors[index],v=gltf.bufferViews[a.bufferView],size={SCALAR:1,VEC3:3}[a.type],Type={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];return new Type(data,28+length+(v.byteOffset||0)+(a.byteOffset||0),a.count*size)}
  const objects=[];
  for(const n of gltf.nodes){if(n.mesh==null)continue;for(const prim of gltf.meshes[n.mesh].primitives){
    const coords=values(prim.attributes.POSITION),ids=values(prim.indices),offset=n.translation||[0,0,0],scale=n.scale||[1,1,1],points=[];
    for(let i=0;i<coords.length;i+=3)points.push(offset.map((s,k)=>s+coords[i+k]*scale[k]));
    const rgb=gltf.materials[prim.material].pbrMetallicRoughness.baseColorFactor.slice(0,3).map(c=>255*Math.pow(c,1/2.2));
    objects.push({name:n.name,points,ids,rgb});
  }}return objects;
}
const box=document.createElement('details');box.id='sahne-21';box.className='fold';
box.innerHTML='<summary>3B eğitim maketini aç</summary><p>Dört katlı örnek bina, bina çevresindeki dört yay ve aile buluşma levhası. Önde, 2023 ayakkabı çizimlerinden yeniden modellenen okuyucu modülü büyütülmüş olarak gösterilir.</p><canvas width="768" height="440" tabindex="0" aria-label="3B eğitim maketi. Döndürmek için sol ve sağ okları kullanın." style="width:100%;height:auto;display:block;background:#16212a;border-radius:12px;touch-action:pan-y"></canvas><div class="controls"><button data-turn="-1">Sola döndür</button><button data-turn="1">Sağa döndür</button><button data-shoe>Ayakkabıyı yakından incele</button><a href="./risk-sahnesi.glb" download>3B modeli indir</a></div><p role="status"></p><details><summary>2023 arşiv paftasındaki radar yayları</summary><img src="./batman-yaylar.webp" style="max-width:100%;height:auto" alt="Batman eğitim paftasında kırmızı merkez, 4 m sarı, 6 m turuncu ve 8 m yeşil yay"><p>Nisan 2023 · Batman İli Kentsel Alan Afet Yönetim Sistemi. Özgün şemada 4, 6 ve 8 metre işaretlenmiştir. Oyundaki 1,5 × yükseklik hesabı ayrı bir eğitim senaryosudur.</p></details>';
const panel=document.querySelector('#zemin');panel.prepend(box);
const c=box.querySelector('canvas'),ctx=c.getContext('2d'),status=box.querySelector('[role=status]');let angle=.57,close=false,objects,loading=false;
function draw(){if(!objects)return;const triangles=[],size=close?160:39,center=close?[-3.35,.35,3.35]:[0,.4,0],co=Math.cos(angle),si=Math.sin(angle);
 for(const o of objects){if(close&&!/taban|Taban dişi|Ayakkabı üstü|Okuyucu|Durum lambası|Dokuma bağ|Saya dikişi|Hoparlör ızgarası|Ses çıkış|Topuk bilekliği|İç astar|Bağ gözü/.test(o.name))continue;
  const pts=o.points.map(([X,Y,Z])=>{let x=X-center[0],y=Y-center[1],z=Z-center[2];let r=si*x+co*z;return [384+(co*x-si*z)*size,220+(r*.53-y*.848)*size,r*.848+y*.53]});
  for(let i=0;i<o.ids.length;i+=3){const a=pts[o.ids[i]],b=pts[o.ids[i+1]],d=pts[o.ids[i+2]];let det=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);let shade=.78+.2*Math.min(1,Math.abs(det)/(1+Math.hypot(b[0]-a[0],b[1]-a[1])*Math.hypot(d[0]-a[0],d[1]-a[1])));triangles.push({a,b,d,depth:(a[2]+b[2]+d[2])/3,base:o.name==='Maket tablası',color:'rgb('+o.rgb.map(v=>Math.round(v*shade)).join(',')+')'})}}
 triangles.sort((a,b)=>Number(b.base)-Number(a.base)||a.depth-b.depth);ctx.clearRect(0,0,c.width,c.height);for(const t of triangles){ctx.fillStyle=ctx.strokeStyle=t.color;ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(t.a[0],t.a[1]);ctx.lineTo(t.b[0],t.b[1]);ctx.lineTo(t.d[0],t.d[1]);ctx.closePath();ctx.fill();ctx.stroke()}
}
box.ontoggle=async()=>{if(!box.open||objects||loading)return;loading=true;try{objects=await readScene();draw();status.textContent='3B model hazır.'}catch{status.textContent='Model açılamadı. Dosyayı indirerek inceleyebilirsiniz.'}finally{loading=false}};
function turn(v){angle+=v;draw()}box.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>turn(Number(b.dataset.turn)*.25));
box.querySelector('[data-shoe]').onclick=e=>{close=!close;e.target.textContent=close?'Tüm sahneyi göster':'Ayakkabıyı yakından incele';draw()};
let last=null;c.onpointerdown=e=>{last=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(last!==null){turn((last-e.clientX)*.012);last=e.clientX}};c.onpointerup=c.onpointercancel=()=>{last=null};c.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowRight'?.2:-.2)}};
if(location.hash==='#sahne'){box.open=true;box.scrollIntoView({block:'start'})}

const gallery=document.createElement('section');
gallery.id='renderler';gallery.className='classroom';
gallery.innerHTML='<h2>Blender stüdyo görünümleri</h2><div class="controls" aria-label="Kamera açısı"></div><figure style="margin:1rem 0"><img class="studio-frame" alt="" style="width:100%;height:auto;display:block;border-radius:10px" width="1600" height="1000"><figcaption></figcaption></figure><a class="studio-open" target="_blank" rel="noopener">Görseli tam boy aç</a>';
const frames=[
 ['01-Genel','Genel görünüm','Bina, dört radar yayı, aile buluşma levhası ve büyütülmüş ayakkabı modülü.'],
 ['02-Radar-Yaylari','Üstten radar','Yayların binanın dış çizgisine göre yerleşimi.'],
 ['03-Ayakkabi-Okuyucu','Ayakkabı detayı','Okuyucu penceresi, hoparlör ızgarası, taban ve bağcıklar.'],
 ['04-Bina-Ve-Levha','Bina ve levha','Dört katlı eğitim binasının girişi ile aile buluşma levhası.']
];
const frame=gallery.querySelector('img'),caption=gallery.querySelector('figcaption');
for(const [file,name,description] of frames){
 const b=document.createElement('button');b.textContent=name;
 b.onclick=()=>{for(const other of gallery.querySelectorAll('button'))other.setAttribute('aria-pressed',String(b===other));frame.src='./'+file+'.webp';frame.alt=description;caption.textContent=description;gallery.querySelector('.studio-open').href=frame.src};
 gallery.querySelector('.controls').append(b);
}
box.before(gallery);gallery.querySelector('button').click();
if(location.hash==='#renderler')gallery.scrollIntoView({block:'start'});

const archive=document.querySelector('#model-kosesi');if(archive){archive.append(gallery,box);if(['#sahne','#renderler'].includes(location.hash)){archive.open=true;archive.scrollIntoView()}}
