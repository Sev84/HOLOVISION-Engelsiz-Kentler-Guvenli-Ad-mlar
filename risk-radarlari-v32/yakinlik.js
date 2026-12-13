export const colors=['#ff4f5d','#ff983a','#ffde52','#65dba5'];
export function limits(height){return [1,2,3,4].map(k=>height*k/2)}
export function riskReading(d,h,error){
 const edges=limits(h),band=edges.findIndex(e=>d<e),i=band<0?4:band;
 const uncertain=edges.some(e=>Math.abs(d-e)<=error);
 const label=['Kırmızı','Turuncu','Sarı','Yeşil','Yayların dışında'][i];
 const ref=1.5*h,gap=Math.round(Math.abs(d-ref));
 return {key:uncertain?'belirsiz':String(i),text:uncertain?'Konum belirsizliği yay sınırını kapsıyor. Bölge ayırt edilemiyor.':label+' eğitim bölgesi. Örnek risk sınırının '+(d<ref?'içindesiniz':'dışındasınız')+'. Sınıra '+gap+' metre.',detail:'Bina kenarına yaklaşık '+Math.round(d)+' m · GPS ±'+Math.ceil(error)+' m.'}
}
export function footprintDistance(x,z,pts){
 let best=Infinity,inside=false;for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));best=Math.min(best,Math.hypot(x-a-t*dx,z-b-t*dz));if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside}return inside?0:best
}
// Trace iso-distance lines from the actual outline, including concave facades.
export function contours(pts,h){
 const edges=limits(h),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),pad=2*h+2,left=Math.min(...xs)-pad,top=Math.min(...zs)-pad;
 const w=Math.max(...xs)+pad-left,d=Math.max(...zs)+pad-top,step=Math.max(.35,Math.max(w,d)/110),nx=Math.ceil(w/step)+1,nz=Math.ceil(d/step)+1;
 const grid=Array.from({length:nz},(_,j)=>Array.from({length:nx},(_,i)=>footprintDistance(left+i*step,top+j*step,pts)));
 return edges.map(v=>{const segments=[];for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const vals=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]],corners=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],cuts=[];
 for(let k=0;k<4;k++){const l=(k+1)%4;if((vals[k]<v)===(vals[l]<v))continue;const t=(v-vals[k])/(vals[l]-vals[k]);cuts.push([left+(corners[k][0]+t*(corners[l][0]-corners[k][0]))*step,top+(corners[k][1]+t*(corners[l][1]-corners[k][1]))*step])}for(let k=1;k<cuts.length;k+=2)segments.push([cuts[k-1],cuts[k]])}return segments})
}
export function reporter(output){
 let last='';return (reading)=>{output(reading.text+' '+reading.detail);if(reading.key!==last){last=reading.key;if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(reading.text);u.lang='tr-TR';speechSynthesis.speak(u)}}}
}
