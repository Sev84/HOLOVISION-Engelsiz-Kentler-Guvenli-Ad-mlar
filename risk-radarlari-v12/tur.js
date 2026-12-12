import steps from './tur-veri.js';

const start = document.createElement('button');
start.id = 'tour-start';
start.innerHTML = '<span aria-hidden="true">▶</span> Sesli demoyu başlat';
document.querySelector('.hero').append(start);
const panel = document.createElement('aside');
panel.id = 'tour-box';
panel.hidden = true;
panel.setAttribute('aria-label', 'Sesli kullanım turu');
panel.innerHTML = '<div aria-live="polite"><strong></strong><p></p></div><button data-pause>Duraklat</button><button data-next>Sonraki</button><button data-stop>Turu kapat</button>';
const pointer = document.createElement('div');
pointer.id = 'tour-pointer';
pointer.hidden = true;
pointer.setAttribute('aria-hidden','true');
pointer.innerHTML = '<svg viewBox="0 0 32 40"><path d="M2 2v31l8-8 7 12 6-4-7-12 12-2z" fill="#ed354b" stroke="white" stroke-width="2"/></svg>';
document.body.append(panel,pointer);
const audio = new Audio(new URL('./tur.mp3',import.meta.url));
const pause = panel.querySelector('[data-pause]');
const next = panel.querySelector('[data-next]');
let index = -1, target, clickTimer;
function point(){
  if(!target || target.hidden)return;
  const r = target.getBoundingClientRect();
  pointer.style.transform = 'translate('+Math.round(r.left+r.width*.53)+'px,'+Math.round(r.top+r.height*.55)+'px)';
}
function show(i){
  clearTimeout(clickTimer);
  target?.classList.remove('tour-target');
  index=i;
  const step=steps[i];
  target=document.getElementById(step.id);
  panel.querySelector('strong').textContent=(i+1)+' / '+steps.length+' · '+step.title;
  panel.querySelector('p').textContent=step.words;
  if(target.hidden && step.id==='load-model')target=document.querySelector('.model-stage');
  target?.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
  target?.classList.add('tour-target');
  point();
  clickTimer=setTimeout(()=>{target?.click();if(step.id==='load-model'){target.classList.remove('tour-target');target=document.querySelector('.model-stage');target.scrollIntoView({block:'start',behavior:'instant'});target.classList.add('tour-target')}point()},480);
  next.disabled=i===steps.length-1;
}
function stop(restore){
  index=-1;clearTimeout(clickTimer);audio.pause();
  target?.classList.remove('tour-target');target=null;
  panel.hidden=pointer.hidden=true;
  if(restore)start.focus();
}
function silent(){
  if(index<0)return;
  pause.disabled=true;
  pause.textContent='Yazılı anlatım';
  next.disabled=false;
  next.textContent=index===steps.length-1?'Bitir':'Sonraki';
}
function play(){audio.play().catch(silent)}
start.onclick=()=>{
  stop(false);panel.hidden=pointer.hidden=false;
  pause.disabled=false;pause.textContent='Duraklat';next.textContent='Sonraki';
  audio.currentTime=0;show(0);play();pause.focus({preventScroll:true});
};
audio.ontimeupdate=()=>{
  if(index>=0 && index+1<steps.length && audio.currentTime>=steps[index+1].start)show(index+1);
};
audio.onended=()=>stop(false);
audio.onerror=()=>{if(index>=0)silent()};
pause.onclick=()=>{
  if(audio.paused){play();pause.textContent='Duraklat'}
  else{audio.pause();pause.textContent='Devam et'}
};
next.onclick=()=>{
  if(index+1>=steps.length){stop(true);return}
  const i=index+1;
  if(!pause.disabled)audio.currentTime=steps[i].start;
  show(i);if(pause.disabled)silent();
};
panel.querySelector('[data-stop]').onclick=()=>stop(true);
window.addEventListener('keydown',e=>{if(index>=0 && e.key==='Escape')stop(true)});
window.addEventListener('scroll',point,{passive:true});window.addEventListener('resize',point);
const versions=document.querySelector('#versions ul');
versions.insertAdjacentHTML('afterbegin','<li><strong>V08 · Tek sitede tüm sekmeler</strong><p><a href="../risk-radarlari-v08/">Siteyi aç</a></p></li>');

versions.insertAdjacentHTML('afterbegin','<li><strong>V09 · Sesli kullanım turu</strong><p><a href="../risk-radarlari-v09/">Siteyi aç</a></p></li>');

versions.insertAdjacentHTML('afterbegin','<li><strong>V10 · Türkçe rehberli gezi</strong><p><a href="../risk-radarlari-v10/">Siteyi aç</a></p></li>');
