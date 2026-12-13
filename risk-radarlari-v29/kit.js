const el=id=>document.getElementById(id);
const activities=[
 ['Modülü bul','Çizimdeki modül nereye takılıyor?',['Levhaya','Ayakkabıya','Telefona'],1,'Üst görünüşte modülün ayakkabıya nasıl oturduğuna bak.'],
 ['Etiketi bul','Okuyucunun tanıdığı etiket nerede?',['Zemin levhasında','Telefon ekranında','Gökyüzünde'],0,'Levhada kullanım çizimine bak.'],
 ['Eşleşmeyi yorumla','Kayıtlı RFID etiketi tanındığında tasarım hangi geri bildirimi öngörüyor?',['Mor park kartı','Yeşil ışık ve sesli bilgi','Bina dayanım puanı'],1,'Kayıtlı etiket okuyucuda sesli açıklamayı başlatır.'],
 ['Gerçek alanı doğrula','Mahallendeki resmî alanı hangi kaynaktan doğrularsın?',['Ayakkabının rengi','AFAD’ın e-Devlet sorgulaması','Herhangi bir park simgesi'],1,'Resmî toplanma alanı sorgulamasını incele.']
];
let step=0,points=0,solved=false,sampled=false;
function speech(t){if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='tr-TR';speechSynthesis.speak(u);}}
function button(parent,label,cb){const b=document.createElement('button');b.textContent=label;b.onclick=cb;parent.append(b);return b;}
function meter(){const i=Math.min(3,Math.floor(points/25));document.body.style.setProperty('--accent',['#ff8982','#ffaf6e','#f5dc6a','#8de1a2'][i]);document.body.style.setProperty('--wash',['#380f17','#422817','#39331b','#163625'][i]);el('score').textContent='Eğitim puanı '+points+' / 100 · '+['Kırmızı','Turuncu','Sarı','Yeşil'][i];document.querySelector('.meter i').style.width=points+'%';}
function draw(){
 window.speechSynthesis?.cancel();el('media').replaceChildren();el('choices').replaceChildren();el('feedback').textContent='';el('next').hidden=true;solved=false;sampled=false;meter();
 if(step===4){el('step').textContent='4 / 4 görev tamamlandı';el('heading').textContent='Eğitim tamamlandı';el('task').textContent='Ayakkabı modülünü, RFID etiketini ve sesli açıklamayı tanıdın. Bir arkadaşına resmî toplanma alanını nasıl doğrulayacağını anlat.';button(el('choices'),'Yeniden başla',()=>{step=0;points=0;draw();});return;}
 const [title,task,options,answer,hint]=activities[step];el('step').textContent='Adım '+(step+1)+' / 4';el('heading').textContent=title;el('task').textContent=task;
 if(step<3){const img=document.createElement('img');img.src='./'+['ust','levha','perspektif'][step]+'.webp';img.alt=['Ayakkabı modülünün üst görünüşü','Zemin levhası ve RFID okuyucu','Ayakkabı perspektifi'][step];el('media').append(img);}
 if(step===3)el('media').innerHTML='<a href="https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama" target="_blank" rel="noopener">AFAD’ın resmî sorgulamasını aç ↗</a><p>Bu etkinlik masa başında uygulanır. Okulda yönlendirmeyi onaylı tahliye planı ve görevliler belirler.</p>';
 options.forEach((opt,i)=>button(el('choices'),opt,()=>{if(solved)return;if(i!==answer){el('feedback').textContent=hint+' Tekrar dene.';return;}solved=true;points+=25;meter();el('feedback').textContent='Doğru eşleştirme. 25 puan kazandın.';el('choices').querySelectorAll('button').forEach(b=>b.disabled=true);el('next').textContent=step===3?'Eğitimi tamamla':'Sonraki adım →';el('next').hidden=false;el('next').focus({preventScroll:true});el('next').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}));
}
el('speak').onclick=()=>speech(el('heading').textContent+'. '+el('task').textContent);el('next').onclick=()=>{step++;draw();el('heading').focus({preventScroll:true});el('heading').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};draw();
