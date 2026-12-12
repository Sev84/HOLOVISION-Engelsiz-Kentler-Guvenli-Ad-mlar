export async function setupPresence(inArea){
 const status=document.querySelector('#firebaseState'),button=document.querySelector('#share');
 const cfg=await fetch('./firebase-client.json').then(r=>r.json());
 if(!cfg.enabled)return;
 let joined=false,timer=null,call=null;
 async function init(){
  const url='https://www.gstatic.com/firebasejs/10.14.1/';
  const [appSdk,authSdk,functionsSdk,checkSdk]=await Promise.all(['app','auth','functions','app-check'].map(s=>import(url+'firebase-'+s+'.js')));
  const app=appSdk.initializeApp(cfg.firebase,'risk-radar');
  checkSdk.initializeAppCheck(app,{provider:new checkSdk.ReCaptchaV3Provider(cfg.appCheckSiteKey),isTokenAutoRefreshEnabled:true});
  const auth=authSdk.getAuth(app);await authSdk.setPersistence(auth,authSdk.inMemoryPersistence);
  await authSdk.signInAnonymously(auth);
  return functionsSdk.httpsCallable(functionsSdk.getFunctions(app,'europe-west1'),'riskRadarPresence');
 }
 async function leave(){
  clearInterval(timer);timer=null;joined=false;
  button.textContent='Anonim katılıma izin ver';button.setAttribute('aria-pressed','false');
  status.textContent='Paylaşım kapalı. Sunucuda etkinlik en geç iki dakikada sona erer.';
  if(call)try{await call({action:'leave'});}catch{}
 }
 async function refresh(){
  if(!inArea()||document.hidden){await leave();return;}
  const result=await call({action:'join'});
  if(!joined)return;
  const n=result.data.count;
  status.textContent=Number.isInteger(n)?'Son 2 dakikada Kayaşehir çalışma alanında izin veren '+n+' etkin oturum.':'Etkin katılım sayısı üç oturum eşiğinin altında.';
 }
 button.disabled=false;status.textContent='İzin verirseniz yalnız Kayaşehir çalışma alanında bulunduğunuz sayılır. Kesin koordinat ve kamera görüntüsü gönderilmez.';
 button.onclick=async()=>{
  if(joined){await leave();return;}
  if(!inArea()){status.textContent='Önce çalışma alanı içinde GPS konumunu etkinleştirin.';return;}
  button.disabled=true;
  try{call=call||await init();joined=true;await refresh();if(joined){button.textContent='Katılımı durdur';button.setAttribute('aria-pressed','true');timer=setInterval(()=>refresh().catch(()=>{status.textContent='Sunucuya ulaşılamadı.';}),60000);}}
  catch{await leave();status.textContent='Firebase ile bağlantı kurulamadı. Sayım doğrulanamadı.';}finally{button.disabled=false;}
 };
 window.addEventListener('risk-radar-stop',()=>{if(joined)leave();});
}
