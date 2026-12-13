const get=id=>document.getElementById(id);
const cfg=(await (await fetch('./firebase-client.json')).json()).firebase;
const top=document.querySelector('header .top'),account=document.createElement('div');
account.className='rr-profile';account.innerHTML='<strong id="rr-score">Misafir · 0 puan</strong><button id="rr-login">Google ile giriş</button><small id="rr-auth-note" role="status"></small>';top.append(account);
const points=100;
let user=null,sdk,auth,db,hasAccountBadge=false,lastAttempt='',pending=false;
const guestKey='rr-course-v31:guest';
function stored(key){try{return localStorage.getItem(key)==="earned"}catch{return false}}
function keep(key){try{localStorage.setItem(key,'earned');return true}catch{return false}}
const accountKey=()=>user?'rr-course-v31:'+user.uid:guestKey;
let sessionBadge=false;
function drawScore(){get('rr-score').textContent=(user?'Hesabım':'Misafir')+' · '+(stored(accountKey())||sessionBadge||hasAccountBadge?'100 puan · Afet Bilinci Rozeti':'0 puan');get('rr-login').textContent=user?'Çıkış yap':'Google ile giriş'}
const note=t=>{get('rr-auth-note').textContent=t};
async function sync(){
 if(!user||!db)return;
 const uid=user.uid,ref=sdk.fs.doc(db,'rrCourseBadges',uid);
 try{if(stored(accountKey())||sessionBadge)await sdk.fs.setDoc(ref,{course:'afet-bilinci',points});
 const row=await sdk.fs.getDocFromServer(ref);if(user?.uid!==uid)return;hasAccountBadge=row.exists();note(hasAccountBadge?'Rozet hesabınızda kayıtlı.':'Hesap açık.');drawScore()
 }catch{if(user?.uid===uid)note('Hesap açık. Rozetin bulut kaydı doğrulanamadı.')}
}
const init=(async()=>{try{
 const url='https://www.gstatic.com/firebasejs/10.14.1/';
 const [a,f,fs]=await Promise.all(['firebase-app','firebase-auth','firebase-firestore'].map(n=>import(url+n+'.js')));
 const app=a.initializeApp(cfg,'rr-education-account');auth=f.getAuth(app);db=fs.getFirestore(app);sdk={f,fs};
 f.onAuthStateChanged(auth,who=>{user=who;hasAccountBadge=false;sessionBadge=false;drawScore();if(user)sync()});return true
 }catch{return false}})();
get('rr-login').onclick=async()=>{if(!sdk){if(!await init){note('Hesap hizmetine erişilemedi. Misafir olarak devam edebilirsiniz.');return}}
 try{if(user){await sdk.f.signOut(auth);note('Hesaptan çıkıldı.');return}
 const provider=new sdk.f.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await sdk.f.signInWithPopup(auth,provider)
 }catch(e){note(({'auth/unauthorized-domain':'Bu site adresi Firebase Google giriş yetkisi bekliyor.','auth/operation-not-allowed':'Firebase projesinde Google giriş sağlayıcısı etkinleştirilmeli.','auth/popup-blocked':'Tarayıcı giriş penceresini engelledi.','auth/popup-closed-by-user':'Giriş penceresi kapatıldı.'})[e.code]||'Google girişi tamamlanamadı. Misafir olarak devam edebilirsiniz.')}}
window.addEventListener('rr-earned',()=>{sessionBadge=true;const saved=keep(accountKey());drawScore();note(saved?'100 puan · Rozet bu cihazda kayıtlı.':'100 puan · Rozet bu oturumda kazanıldı.');if(user)sync()});
drawScore();

const dataset=JSON.parse(get('dataset').textContent), places=dataset.features;
const panel=document.createElement('section');panel.id='harita-merkezi';panel.innerHTML='<h2>Radar haritası</h2><div class="controls"><button data-mode="places" aria-pressed="true">Yer kayıtları</button><button data-mode="community" aria-pressed="false">Katılım sıklığı</button><button id="rr-density">Gözlem sıklığı</button><button id="rr-district">İlçe sorgula</button></div><div id="rr-overview" aria-label="Kayaşehir yer ve katılım haritası"></div><p role="status" id="rr-map-info"></p><details><summary>Haritadaki kayıtları listele</summary><input type="search" aria-label="Yer adına göre ara" placeholder="Yer adına göre ara"><ul id="rr-place-list"></ul></details>';
document.querySelector('.rr-masthead').after(panel);
const center=L.map('rr-overview',{scrollWheelZoom:false});L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap katkıda bulunanlar'}).addTo(center);
const outlines=JSON.parse(get('vectors').textContent);L.geoJSON(outlines,{style:{color:'#819589',weight:1,fillOpacity:.07},interactive:false}).addTo(center);
center.fitBounds(L.latLngBounds(places.map(p=>[...p.geometry.coordinates].reverse())),{padding:[8,8],maxZoom:15});
const layers=L.layerGroup().addTo(center),colors={parks:'#5bd5a4',transport:'#8ebffa',schools:'#ffcf69',hospitals:'#ff8b89'};
const station='kayasehir',site=places.find(p=>p.properties.name.includes('Çam ve Sakura Şehir Hastanesi'));
let mode='places',round=0,subscribed=false;
function list(){const term=panel.querySelector('input').value.toLocaleLowerCase('tr');const ul=get('rr-place-list');ul.replaceChildren();layers.clearLayers();
 for(const place of places.filter(p=>p.properties.name.toLocaleLowerCase('tr').includes(term))){const ll=[...place.geometry.coordinates].reverse();const b=document.createElement('button');b.textContent=place.properties.name;
 const label=document.createElement('span');label.textContent=b.textContent;const marker=L.circleMarker(ll,{radius:5,color:colors[place.properties.kind]||'#fff',fillOpacity:.85}).addTo(layers).bindPopup(label);b.onclick=()=>{center.setView(ll,16);marker.openPopup();get('rr-overview').scrollIntoView({block:'center'})};const li=document.createElement('li');li.append(b);ul.append(li)}
 get('rr-map-info').textContent=ul.children.length+' yer · OpenStreetMap veri alımı '+dataset.retrieved+'. İlçe sorgusunda çevrimiçi bina kayıtlarını yenileyebilirsiniz.'}
function renderCount(n){layers.clearLayers();const ll=[...site.geometry.coordinates].reverse();L.circleMarker(ll,{radius:6,color:'#fff',fillColor:'#df7158',fillOpacity:1}).addTo(layers);if(n>0)for(const factor of [1,.69,.38])L.circleMarker(ll,{radius:(12+8*Math.log2(n+1))*factor,color:'#ff977c',weight:1,fillOpacity:.09,interactive:false}).addTo(layers);get('rr-map-info').textContent='Kayaşehir eğitim örneği · '+n+' paylaşılmış tamamlama. Halkalar eğitim katılım sıklığını gösterir.'}
async function community(){const id=++round;layers.clearLayers();get('rr-map-info').textContent='Ortak kayıtlar okunuyor…';
 try{const url='https://firestore.googleapis.com/v1/projects/'+cfg.projectId+'/databases/(default)/documents/rrCourseAreas/'+station;
 const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(10000)}),v=await r.json();if(id!==round||mode!=='community')return;if(r.ok&&v.fields?.n?.integerValue!=null)renderCount(Number(v.fields.n.integerValue));else if(r.status===404&&/document .*not found/i.test(v.error?.message||''))renderCount(0);else throw Error()
 }catch{if(id===round&&mode==='community')get('rr-map-info').textContent='Ortak eğitim sayacı okunamadı. Katılım sıklığı verisi bekleniyor.'}}
function activate(next){mode=next;round++;panel.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode)));panel.querySelector('details').hidden=mode!=='places';if(mode==='places')list();else community()}
panel.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>activate(b.dataset.mode));panel.querySelector('input').oninput=list;list();setInterval(()=>{if(!document.hidden&&mode==='community')community()},60000);
get('rr-density').onclick=()=>{get('geo-button').click();get('density').checked=true;get('density').dispatchEvent(new Event('change'));get('map').scrollIntoView({block:'center'})};
get('rr-district').onclick=()=>{get('district-name')?.focus();get('district-name')?.scrollIntoView({block:'center'})};
window.addEventListener('rr-share',async()=>{const msg=get('badge-share-status');if(pending)return;pending=true;
 try{if(!(await init))throw Error();const f=sdk.f,fs=sdk.fs;let u=user;
 if(!u){const apps=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');const app=apps.getApps().find(a=>a.name==='rr-badge-share')||apps.initializeApp(cfg,'rr-badge-share');const anon=f.getAuth(app);await anon.authStateReady();u=anon.currentUser||(await f.signInAnonymously(anon)).user;var shareDb=fs.getFirestore(app)}
 const cloud=shareDb||db;const key=fs.doc(cloud,'rrCourseShares',u.uid),total=fs.doc(cloud,'rrCourseAreas',station);
 const added=await fs.runTransaction(cloud,async tx=>{if((await tx.get(key)).exists())return false;tx.set(key,{station});tx.set(total,{n:fs.increment(1)},{merge:true});return true});
 msg.textContent=added?'Eğitim noktasına bir katılım eklendi.':'Bu kullanıcı bu eğitim noktasında zaten sayıldı.';activate('community')
 }catch{msg.textContent='Ortak sayaç kaydı doğrulanamadı. Yeniden deneyebilirsiniz.'}finally{pending=false}});
