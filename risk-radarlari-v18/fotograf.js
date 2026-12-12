const panel=document.createElement('section');
panel.className='region-switch';
panel.innerHTML='<h2>Alan fotoğrafı</h2><p>Galerinizden veya bilgisayarınızdan bir fotoğraf seçerek çevreyi inceleyin. Seçtiğiniz fotoğraf yalnız bu sekmede görüntülenir.</p><label for="field-photo">Fotoğraf seç · JPG, PNG veya WebP</label><input type="file" id="field-photo" accept="image/jpeg,image/png,image/webp"><div class="controls"><button id="photo-example">Pilot fotoğrafını aç</button><button id="photo-remove" hidden>Fotoğrafı kaldır</button></div><figure hidden><img alt=""><figcaption></figcaption></figure><p role="status"></p>';
document.querySelector('#field').prepend(panel);
document.getElementById('field-button').textContent='Kamera, fotoğraf ve bina radarı';
const input=panel.querySelector('input'),example=panel.querySelector('#photo-example'),remove=panel.querySelector('#photo-remove'),figure=panel.querySelector('figure'),caption=panel.querySelector('figcaption'),status=panel.querySelector('[role=status]');
let serial=0,activeURL='';
function clear(){
 serial++;if(activeURL)URL.revokeObjectURL(activeURL);activeURL='';input.value='';figure.hidden=remove.hidden=true;figure.querySelector('img').removeAttribute('src');caption.replaceChildren();status.textContent='';
}
async function display(file){
 clear();const token=serial;
 if(file&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024)){status.textContent='20 MB veya daha küçük bir JPG, PNG ya da WebP seçin.';return}
 const img=new Image();img.alt=file?'Seçtiğiniz alan fotoğrafı':'Başakşehir Çam ve Sakura Şehir Hastanesi';
 const src=file?URL.createObjectURL(file):new URL('./pilot-hastane.webp',import.meta.url).href;
 if(file)activeURL=src;
 img.src=src;
 try{await img.decode()}catch{if(serial===token){clear();status.textContent='Fotoğraf açılamadı. Başka bir dosya seçin.'}return}
 if(token!==serial)return;
 figure.querySelector('img').replaceWith(img);
 if(file)caption.textContent=file.name;
 else caption.innerHTML='Başakşehir Çam ve Sakura Şehir Hastanesi · 2021 · Krnzysf. <a href="https://commons.wikimedia.org/wiki/File:Cam-Sakura.jpg" target="_blank" rel="noopener">Kaynak fotoğraf</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> · Web için küçültüldü ve WebP’ye çevrildi.';
 remove.hidden=figure.hidden=false;status.textContent='Fotoğraf hazır. Görüntüdeki girişleri ve açık alanları inceleyebilirsiniz.';
}
input.onchange=()=>{const file=input.files[0];if(file)display(file)};example.onclick=()=>display(null);remove.onclick=clear;
document.querySelector('#versions ul').insertAdjacentHTML('afterbegin','<li><strong>V12 · Kayaşehir ve yakın çevre</strong><p><a href="../risk-radarlari-v12/">Siteyi aç</a></p></li>');
