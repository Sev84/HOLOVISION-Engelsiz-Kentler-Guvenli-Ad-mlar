const copy={
  geo:['Pilot haritayı veya kendi çevrenizdeki yerleri inceleyebilirsiniz.','Kayaşehir’i seçin ya da “Bulunduğum çevreyi göster”e dokunun. Yer türünü seçip listeden bir noktayı açın.'],
  model:['Öğrencilerin hazırladığı maket ve beş özgün kart burada.','Bir karta dokunup sesini dinleyin. “3B maketi aç” ile modeli döndürün. Senaryo puanı için olasılık ve şiddeti seçin.'],
  field:['Bu alanda saha görüntülerini inceleyebilir ve bina radarını deneyebilirsiniz.','Cihazınızdan “Fotoğraf seç”e dokunun veya pilot fotoğrafını açın. Canlı görüntü için kamera seçeneğini kullanın. Yönü sürgüyle değiştirebilirsiniz.'],
  shoe:['Ayakkabı prototipinin engel uyarısını burada deneyebilirsiniz.','“Maket engelini canlandır”a dokunun. Uyarıyı okuyun veya sesini dinleyin. Ardından haritaya ya da kamera radarına geçebilirsiniz.'],
  lesson:['Dört kısa görevle başlangıç düğümünü, park kartını, ayakkabı uyarısını ve resmî kaynağı eşleştirin.','Bir cevap seçin. İpucuyla tekrar deneyebilir, doğru cevapla 25 puan kazanabilirsiniz. Ayakkabı görevinde önce mor örneğe dokunun.'],
  gis:['Pilot alanın coğrafi verilerini ve uydu çekim kayıtlarını inceleyebilirsiniz.','Copernicus kataloğunu sorgulayın. Çekim tarihini ve bulut oranını okuyun. Haritaya dönerek aynı bölgeyi inceleyebilirsiniz.'],
  versions:['Projenin önceki yayımlarına buradan ulaşabilirsiniz.','İstediğiniz sürümü bulun ve “Siteyi aç”a dokunun. Her sürümün kendine ait bir adresi vardır.']
};
const tabs=document.getElementById('tabs');
const wrap=document.createElement('div');wrap.className='section-nav';tabs.before(wrap);wrap.append(tabs);
function arrow(dir,label){
 const b=document.createElement('button');b.className='section-arrow';b.type='button';b.textContent=dir<0?'‹':'›';b.setAttribute('aria-label',label);
 b.onclick=()=>{const list=[...tabs.children],idx=list.indexOf(tabs.querySelector('[aria-selected=true]'));list[Math.max(0,Math.min(list.length-1,idx+dir))].click()};
 return b;
}
const prev=arrow(-1,'Önceki bölümü aç'),next=arrow(1,'Sonraki bölümü aç');wrap.prepend(prev);wrap.append(next);
const help=document.createElement('button');help.id='area-help';help.type='button';help.setAttribute('aria-haspopup','dialog');help.innerHTML='<b aria-hidden="true">?</b><span>Bölüm yardımı</span>';document.body.append(help);
const dlg=document.createElement('dialog');dlg.id='help-sheet';dlg.setAttribute('aria-labelledby','help-title');dlg.innerHTML='<h2 id="help-title"></h2><h3>Bu alan nedir?</h3><p></p><h3>Nasıl kullanırım?</h3><p></p><button autofocus>Kapat</button>';document.body.append(dlg);
function refresh(){
 const active=tabs.querySelector('[aria-selected=true]');if(!active)return;
 const info=copy[active.getAttribute('aria-controls')];dlg.querySelector('h2').textContent=active.textContent;
 const ps=dlg.querySelectorAll('p');ps[0].textContent=info[0];ps[1].textContent=info[1];help.setAttribute('aria-label',active.textContent+' bölüm yardımı');
 prev.disabled=active===tabs.firstElementChild;next.disabled=active===tabs.lastElementChild;
 if(matchMedia('(max-width:650px)').matches){tabs.scrollLeft+=active.getBoundingClientRect().left-tabs.getBoundingClientRect().left-(tabs.clientWidth-active.offsetWidth)/2}
}
new MutationObserver(refresh).observe(tabs,{subtree:true,attributes:true,attributeFilter:['aria-selected'],childList:true,characterData:true});refresh();
help.onclick=()=>{refresh();dlg.showModal()};dlg.querySelector('button').onclick=()=>dlg.close();dlg.onclose=()=>help.focus({preventScroll:true});
function compact(){help.classList.toggle('compact',scrollY>100);const rect=wrap.getBoundingClientRect();help.style.bottom=rect.bottom>innerHeight-76 && rect.top<innerHeight-8?'80px':''}
addEventListener('scroll',compact,{passive:true});addEventListener('resize',refresh);compact();
document.querySelector('#versions ul').insertAdjacentHTML('afterbegin','<li><strong>V13 · Alan fotoğrafı ve kamera</strong><p><a href="../risk-radarlari-v13/">Siteyi aç</a></p></li>');
