const pages=[
 ['⌖','Bina haritası','Bir ilçeyi arayın veya pilot haritayı açın.','Mavi bina izine dokunun. Adını, kat bilgisini ve kamera seçeneklerini görün.','pilot'],
 ['◉','Kamera ve radar','Haritada seçtiğiniz binayı telefon kamerasında inceleyin.','Bina seçtikten sonra “Telefon kamerasıyla doğrult”a dokunun. Konum ve kamera izni verip telefonu dik tutun.','camera'],
 ['◎','Aile buluşma oyunu','Bina çevresindeki renkli yayları masa başında deneyin.','Kaydırıcıyı hareket ettirin. Sınıra ve örnek aile noktasına kalan iki ayrı mesafeyi karşılaştırın.','ground-start'],
 ['♫','Renkli zemin izleri','Park, durak, sosyal alan ve hastanenin seslerini keşfedin.','“Renkli izler”i seçin. Bir simgeye dokunun veya yürüyüş benzetimini başlatın.','traces'],
 ['▧','3B maket ve renderlar','Dört kamera açısından binayı ve ayakkabıyı inceleyin.','Bir kadraj seçin. Modeli döndürmek için “3B eğitim maketini aç” bölümünü açın.','renderler'],
 ['◈','Ayakkabı çizimleri','Özgün tasarımın parçalarını tanıyın.','Üstten, yandan ve perspektif görünümleri karşılaştırın. Okuyucunun zemin levhasına bakan bölümünü bulun.','model-button'],
 ['♪','Etiket eşleşmesi','Okuyucunun iki farklı etikete nasıl yanıt verdiğini deneyin.','Kayıtlı ve tanımsız etiketi sırayla okutun. Yazılı ve sesli geri bildirimi karşılaştırın.','shoe-button'],
 ['★','Öğrenci görevleri','Gerçek fotoğraf, mesafe simülasyonu ve harita doğrulamasıyla ilerleyin.','Fotoğrafta bir öğe seçin. Modeldeki mesafeyi değiştirip harita adımına geçin.','lesson-button'],
 ['⌕','Yakın çevre haritası','Pilot alanı veya bulunduğunuz çevredeki kayıtları görüntüleyin.','Yer türünü seçin ve listeden bir kaydı açın. Park işareti tek başına resmî toplanma alanını göstermez.','geo-button'],
 ['▣','Fotoğraf ve saha','Bir fotoğrafı cihazdan yükleyin veya örnek görüntüyü inceleyin.','Kamera ve bina radarı sekmesinde fotoğraf seçeneğini açın. Fotoğraftan yapı dayanımı ölçülmez.','field-button'],
 ['▦','Saha ve CBS','Harita ve uydu kayıtlarının tarihini ve kaynağını okuyun.','CBS ekranında sorgu yapın. Çekim tarihine ve bulut oranına bakın.','gis-button'],
 ['◷','Sürümler','Daha önce kullanılan sürümü açın.','Sürümler sekmesinden istediğiniz sürümün site bağlantısını seçin.','versions-button'],
 ['♬','Sesli demo','Siteyi adım adım sesli gezin.','Demoyu başlatın. Duraklatabilir, sonraki bölüme geçebilir veya turu kapatabilirsiniz.','tour-start'],
 ['♟','Anonim katılım','Genel oturum sayımını ve isteğe bağlı bildirimleri görün.','Katılım ve bildirimler bölümünü açın. Sayıma katılma ve yaklaşık bölge paylaşımı ayrı seçeneklerdir.','rr-toggle']
];
const hero=document.querySelector('.hero'),guide=document.createElement('section');guide.id='kullanim';guide.setAttribute('aria-label','Kullanım rehberi');
guide.innerHTML='<h2>Nereden başlayayım?</h2><div class="guide-short"></div><details><summary>☰ Tüm ekranlar · Kullanım rehberi</summary><label>Ekran seçin <select></select></label><h3></h3><p></p><p></p><button type="button">Bu ekranı aç →</button></details>';
hero.after(guide);const style=document.createElement('style');style.textContent='#kullanim{max-width:1100px;margin:1rem auto;padding:1rem;border:1px solid #48515b;border-radius:14px;background:#15212b;color:#fff}#kullanim h2{font-size:1.35rem;margin:0 0 .6rem}#kullanim details{margin-top:.7rem}#kullanim summary{cursor:pointer;padding:.6rem 0;color:#ffd797}#kullanim select{max-width:100%}.guide-short{display:flex;gap:.5rem;flex-wrap:wrap}.guide-short button{min-height:44px}.guide-short button:first-child{border-color:#f39657}#district-buildings button{margin:.2rem;min-height:42px}';document.head.append(style);
const detail=guide.querySelector('details'),sel=guide.querySelector('select'),desc=guide.querySelectorAll('p');
pages.forEach(([icon,name],i)=>sel.add(new Option(icon+' '+name,i)));
function show(i){sel.value=i;const row=pages[i];guide.querySelector('h3').textContent=row[0]+' '+row[1];desc[0].textContent=row[2];desc[1].textContent=row[3]}
sel.onchange=()=>show(Number(sel.value));show(0);
function open(i){const key=pages[i][4],by=id=>document.getElementById(id);let t=by(key);if(['model-button','shoe-button'].includes(key)){const a=by('model-kosesi');a.open=true;a.scrollIntoView();return} if(key==='lesson-button'){document.querySelector('.rr-guide-launch').click();return}
 if(key==='pilot'||key==='camera'){if(!document.querySelector('#district-map path.leaflet-interactive'))by('ar-pilot').click();t=by('district-map')}
 else if(key==='traces'){by('ground-start').click();document.querySelector('#zemin [data-mode=iz]').click();t=by('ground-palette')}
 else if(t?.getAttribute('role')==='tab'){t.click();t=by(t.getAttribute('aria-controls'))}
 else if(key==='rr-toggle'){if(t.getAttribute('aria-expanded')==='false')t.click();t=by('rr-panel')}
 else if(t?.tagName==='BUTTON'){t.click();if(key==='ground-start')t=by('ground-distance')}
 t?.scrollIntoView({block:'center',behavior:'instant'})
}
detail.querySelector('button').onclick=()=>open(Number(sel.value));
for(const [i,title] of [[7,'★ Öğrenciyim · Göreve başla'],[0,'⌖ Çevremdeki binayı seç'],[2,'◎ Radar oyununu dene']]){const b=document.createElement('button');b.textContent=title;b.onclick=()=>open(i);guide.querySelector('.guide-short').append(b)}
const list=document.querySelector('#district-buildings'),search=document.createElement('input'),more=document.createElement('button');search.type='search';search.placeholder='Bina adı veya OSM kodu';search.setAttribute('aria-label','Bina listesini filtrele');more.textContent='Daha fazla bina göster';list.before(search);list.after(more);let limit=10;
function filter(){const s=search.value.toLocaleLowerCase('tr').trim();let n=0;for(const b of list.children){if(!b.dataset.label){b.dataset.label=b.textContent;b.textContent='▦ '+b.textContent}const match=b.dataset.label.toLocaleLowerCase('tr').includes(s);b.hidden=!match||n>=limit;if(match)n++}more.hidden=n<=limit}
search.oninput=()=>{limit=10;filter()};more.onclick=()=>{limit+=10;filter()};new MutationObserver(filter).observe(list,{childList:true});filter();
if(location.hash==='#kullanim'){detail.open=true;guide.scrollIntoView({block:'start'})}
