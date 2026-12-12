export async function setupPresence(inArea) {
  const status = document.querySelector('#firebaseState');
  const button = document.querySelector('#share');
  const cfg = await fetch('./firebase-client.json', {cache:'no-store'}).then(r => r.json());
  if (!cfg.enabled) return;
  const name = 'projects/' + cfg.firebase.projectId + '/databases/(default)/documents';
  const endpoint = 'https://firestore.googleapis.com/v1/' + name;
  let user, timer, active = false, generation = 0, working = false;
  const consentText = 'GPS yalnız cihazda denetlenir. İzinle, Kayaşehir için iki dakikalık zaman diliminde bir oturum sayılır. Sunucuda anonim oturum kodu ve son katılım dilimi saklanır. Sayı en az üç oturumda görünür.';
  async function authenticate() {
    if (user) return;
    const base = 'https://www.gstatic.com/firebasejs/10.14.1/';
    const [apps, auths] = await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')]);
    const app = apps.getApps().find(a => a.name === 'radar') || apps.initializeApp(cfg.firebase,'radar');
    const auth = auths.getAuth(app);
    await auths.setPersistence(auth, auths.browserSessionPersistence);
    await auth.authStateReady();
    user = auth.currentUser || (await auths.signInAnonymously(auth)).user;
  }
  function stop(message) {
    ++generation;
    clearInterval(timer);
    active = false;
    button.disabled = false;
    button.textContent = 'Anonim katılıma izin ver';
    button.setAttribute('aria-pressed','false');
    status.textContent = message;
  }
  async function refresh() {
    if (working || !active) return;
    if (!inArea() || document.hidden) return stop('Sayım durdu. Bu dilimdeki katılım, dilim sonunda geçerliliğini yitirir.');
    working = true;
    const attempt = generation;
    const valid = () => active && generation === attempt && inArea() && !document.hidden;
    try {
      await authenticate();
      const headers = {Authorization:'Bearer '+await user.getIdToken(), 'Content-Type':'application/json'};
      if (!valid()) return;
      const w = Math.floor(Date.now()/120000);
      const session = '/radarSessions/'+user.uid;
      const total = '/radarTotals/kayasehir';
      const read = path => fetch(endpoint+path,{headers,cache:'no-store'});
      const record = await read(session);
      if (!record.ok && record.status !== 404) throw Error('oturum');
      const prior = record.ok ? Number((await record.json()).fields.w.integerValue) : -1;
      if (w !== prior) {
        const fields = {w:{integerValue:String(w)}};
        const marker = {update:{name:name+session,fields}};
        let accepted = false;
        for (const reset of [false,true,false]) {
          if (!valid()) return;
          const counter = reset
            ? {update:{name:name+total,fields:{...fields,n:{integerValue:'1'}}}}
            : {update:{name:name+total,fields},updateMask:{fieldPaths:['w']},
               updateTransforms:[{fieldPath:'n',increment:{integerValue:'1'}}]};
          const r = await fetch(endpoint+':commit',{method:'POST',headers,body:JSON.stringify({writes:[marker,counter]})});
          if (r.ok) { accepted=true; break; }
          if (r.status!==403) break;
        }
        if (!accepted) throw Error('sayım');
      }
      if (!valid()) return;
      const result = await read(total);
      let message;
      if (result.ok) message = 'Bu iki dakikalık dilimde Kayaşehir çalışma alanında '+(await result.json()).fields.n.integerValue+' anonim oturum katıldı.';
      else if(result.status===403) message = 'Katılım alındı. Bu zaman diliminde yayımlanabilir toplam henüz yok (en az üç oturum).';
      else throw Error('toplam');
      if (valid()) status.textContent=message;
    } catch {
      if (valid()) status.textContent='Sayım doğrulanamadı. İnternet bağlantısı ve cihaz saatini kontrol edin.';
    } finally { working=false; }
  }
  button.disabled=false;
  status.textContent=consentText;
  button.onclick = () => {
    if (active) return stop('Katılım durduruldu. Mevcut zaman dilimi sona erince oturum sayımdan çıkar.');
    if (!inArea()) { status.textContent='Önce çalışma alanında GPS konumunu etkinleştirin. '+consentText; return; }
    active=true; ++generation;
    button.textContent='Katılımı durdur'; button.setAttribute('aria-pressed','true');
    status.textContent='Anonim katılım kaydediliyor…';
    refresh(); timer=setInterval(refresh,30000);
  };
  const close=()=>{if(active)stop('Katılım durduruldu. Yeniden katılmak için izin verin.');};
  window.addEventListener('risk-radar-stop',close);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)close();});
}
