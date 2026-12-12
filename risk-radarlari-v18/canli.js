const bar=document.createElement('section');bar.id='live-bar';bar.setAttribute('aria-label','Ses ve anonim katılım');
bar.innerHTML='<div class="live-row"><button id="radar-audio">Açılış sesi</button><span>Aktif oturum <b id="rr-now">—</b></span><span>Toplam katılım <b id="rr-total">—</b></span><button id="rr-toggle" aria-expanded="false">Katılım ve bildirimler</button></div><div id="rr-panel" hidden><p>Aktif sayı, bu iki dakikalık dilimde katılan oturumları gösterir. Toplam, sayımı kabul eden anonim tarayıcı oturumlarıdır.</p><button id="rr-consent">Anonim sayıma katıl</button> <button id="rr-area" disabled>Yaklaşık bölgemi paylaş</button><p id="rr-location"></p><label>Anonim bildirim <select id="rr-kind"><option value="passage">Geçişte engel gözlemi</option><option value="sign">Yönlendirme işareti gözlemi</option><option value="route">Eğitim rotası gözlemi</option></select></label> <button id="rr-report" disabled>Özeti gönder</button><p id="rr-recent" aria-live="polite"></p></div><small id="rr-state" role="status"></small>';
document.querySelector('header .top').after(bar);
const el=id=>document.getElementById(id),status=el('rr-state');
el('rr-toggle').onclick=()=>{const p=el('rr-panel');p.hidden=!p.hidden;el('rr-toggle').setAttribute('aria-expanded',String(!p.hidden))};
const sound=el('radar-audio');let silent=false,audio;
try{silent=localStorage.getItem('rr-intro-silent')==='1'}catch{}
function soundLabel(){sound.textContent=silent?'Açılış sesini aç':'Açılış sesini kapat';sound.setAttribute('aria-pressed',String(!silent))}
function play(){if(silent||!audio)return;audio.currentTime=0;audio.play().catch(()=>{})}
audio=new Audio(new URL('./radar-giris.wav',import.meta.url));audio.volume=.4;soundLabel();
let unlocked=false;audio.onplaying=()=>{unlocked=true};play();
document.addEventListener('pointerdown',e=>{if(!unlocked&&!e.target.closest('#radar-audio,#tour-start'))play()},{once:true});
sound.onclick=()=>{silent=!silent;try{localStorage.setItem('rr-intro-silent',silent?'1':'0')}catch{}if(silent)audio.pause();else play();soundLabel()};
document.addEventListener('click',e=>{if(e.target.closest('#tour-start'))audio.pause()});
const areaNames={istanbul:'İstanbul çevresi',ankara:'Ankara çevresi',izmir:'İzmir çevresi',other:'Diğer bölgeler'};
const messages={passage:'Bir katılımcı geçişte engel gözlemi bildirdi.',sign:'Bir katılımcı yönlendirme işareti hakkında gözlem bildirdi.',route:'Bir katılımcı eğitim rotası hakkında gözlem bildirdi.'};
const base='https://www.gstatic.com/firebasejs/10.14.1/';
let db,api,user,auth,authApi,project,joined=false,area='',timer,busy=false;
const windowId=()=>Math.floor(Date.now()/120000);
function blank(){el('rr-now').textContent=el('rr-total').textContent='—';el('rr-location').textContent='';el('rr-recent').textContent=''}
function firebaseError(){blank();status.textContent='Bulut sayımı şu anda doğrulanamıyor.'}
async function summary(){
 const url='https://firestore.googleapis.com/v1/projects/'+project+'/databases/(default)/documents/rrPublic/site';
 try{const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});const d=await r.json();
 if(!r.ok){if(r.status===404&&/document .*not found/i.test(d.error?.message||'')){blank();status.textContent='İlk anonim katılım bekleniyor.'}else firebaseError();return}
 const f=d.fields;const w=Number(f.w.integerValue);el('rr-now').textContent=w===windowId()?f.n.integerValue:'0';el('rr-total').textContent=f.total.integerValue;
 status.textContent=joined?'Anonim sayım açık.':'Anonim oturum istatistikleri';
 const recent=f.last?.stringValue,at=Date.parse(f.at?.timestampValue||'');el('rr-recent').textContent=messages[recent]&&Date.now()-at<86400000?'Son 24 saat · '+messages[recent]:'Son 24 saatte yayımlanan bildirim yok.';
 }catch{firebaseError()}
}
function controls(){el('rr-consent').textContent=joined?'Katılımı durdur':'Anonim sayıma katıl';el('rr-area').disabled=el('rr-report').disabled=!joined}
async function initAuth(){
 if(user)return;
 const cfg=await fetch('./firebase-client.json').then(r=>r.json());
 const [apps,auths,fs]=await Promise.all(['firebase-app','firebase-auth','firebase-firestore'].map(n=>import(base+n+'.js')));
 const app=apps.getApps().find(a=>a.name==='site-presence')||apps.initializeApp(cfg.firebase,'site-presence');authApi=auths;auth=auths.getAuth(app);await auths.setPersistence(auth,auths.browserSessionPersistence);await auth.authStateReady();user=auth.currentUser||(await auths.signInAnonymously(auth)).user;db=fs.getFirestore(app);api=fs;
}
async function pulse(code=''){
 if(busy||document.hidden||!joined)return;busy=true;
 try{
 await initAuth();const global=api.doc(db,'rrPublic','site'),marker=api.doc(db,'rrPrivate',user.uid);
 await api.runTransaction(db,async tx=>{
 const mr=await tx.get(marker),gr=await tx.get(global),old=mr.data()||{},g=gr.data()||{};
 if(!joined||document.hidden)throw Error('stopped');
 if(code&&windowId()===old.reportWindow)throw Error('rate');
 const w=windowId();const tick=old.w!==w;const useArea=area&&(tick||!old.area);if(!tick&&!code&&!useArea)return;
 const next={w,n:(g.w===w?g.n:0)+(tick?1:0),total:(g.total||0)+(mr.exists()?0:1),last:code||g.last||'',at:code||!gr.exists()?api.serverTimestamp():g.at};
 tx.set(marker,{w,area:useArea?area:(tick?'':old.area||''),reportWindow:code?w:old.reportWindow??-1});if(gr.exists()){const update={w:next.w,n:next.n,total:next.total};if(code){update.last=code;update.at=api.serverTimestamp()}tx.update(global,update)}else tx.set(global,next);
 if(useArea)tx.set(api.doc(db,'rrWindows',String(w),'regions',area),{n:api.increment(1)},{merge:true});
 });await summary();
 if(area){try{const r=await api.getDocFromServer(api.doc(db,'rrWindows',String(w),'regions',area));el('rr-location').textContent=areaNames[area]+' · '+r.data().n+' aktif anonim oturum.'}catch(e){el('rr-location').textContent=areaNames[area]+(e.code==='permission-denied'?' · Sayı gösterilmiyor. Yayım eşiği üç oturum.':' · Bölge sayısı doğrulanamadı.')}}
 if(code)status.textContent='Anonim bildiriminiz alındı.';
 }catch(e){if(e.message==='stopped')return;if(e.message==='rate')status.textContent='Bu iki dakikalık dilimde bir bildirim gönderebilirsiniz.';else {await summary();status.textContent='Katılım güncellemesi doğrulanamadı. Genel sayaç ayrı okunur.'}}finally{busy=false}
}
el('rr-consent').onclick=async()=>{joined=!joined;controls();if(joined)await pulse();else{area='';el('rr-location').textContent='';status.textContent='Yeni katılım bildirimleri durdu.'}};
el('rr-area').onclick=()=>{if(!joined||!navigator.geolocation)return;status.textContent='Konum izni bekleniyor. Yalnız bölge etiketi paylaşılır.';navigator.geolocation.getCurrentPosition(({coords:c})=>{if(!joined)return;const a=c.latitude,o=c.longitude;area=a>40.8&&a<41.4&&o>28.2&&o<29.8?'istanbul':a>39.5&&a<40.3&&o>32.4&&o<33.4?'ankara':a>38&&a<38.8&&o>26.7&&o<27.7?'izmir':'other';pulse()},()=>{status.textContent='Konum alınamadı. Bölgesiz katılım sürebilir.'},{timeout:12000})};
el('rr-report').onclick=()=>pulse(el('rr-kind').value);
const cfg=await fetch('./firebase-client.json').then(r=>r.json());project=cfg.firebase.projectId;summary();
timer=setInterval(()=>{if(!document.hidden){if(joined)pulse();else summary()}},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(joined)pulse();else summary()}});
document.querySelector('#versions ul').insertAdjacentHTML('afterbegin','<li><strong>V17 · Açılış sesi ve anonim katılım</strong><p><a href="../risk-radarlari-v17/">Siteyi aç</a></p></li>');
