export async function mount(stage) {
  const response=await fetch('./maket-mesh.gz');
  if(!response.ok)throw Error();
  const buffer=await response.arrayBuffer();
  const stream=new Blob([buffer]).stream();
  const meshes=await new Response(new Uint8Array(buffer)[0]===31?stream.pipeThrough(new DecompressionStream('gzip')):stream).json();
  const vertices=[],faces=[];
  for(const [v,tri,colors] of meshes){
    const offset=vertices.length;
    for(const p of v)vertices.push(p);
    for(const [a,b,c,m] of tri)faces.push([a+offset,b+offset,c+offset,colors[m]||[150,150,150]]);
  }
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v);
  for(const p of vertices)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}
  for(const p of vertices)for(let k=0;k<3;k++)p[k]-=(lo[k]+hi[k])/2;
  const diameter=Math.max(...hi.map((x,i)=>x-lo[i]));
  const canvas=document.createElement('canvas');canvas.tabIndex=0;canvas.setAttribute('aria-label','Özgün üç boyutlu maket. Yön tuşlarıyla döndürün.');canvas.style.cssText='width:100%;height:clamp(230px,38vh,400px);display:block;touch-action:none';
  stage.replaceChildren(canvas);
  const ctx=canvas.getContext('2d');
  let angle=-.5,tilt=.72,zoom=1,last=null,queued=false;
  function draw(){
    queued=false;
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(devicePixelRatio,1.6);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const sc=Math.min(w,h)*.81*zoom/diameter,ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
    const pv=vertices.map(([x,y,z])=>{const depth=x*sa+y*ca;return [w/2+(x*ca-y*sa)*sc,h/2-(depth*st+z*ct)*sc,depth*ct-z*st];});
    const ordered=faces.map(f=>[pv[f[0]][2]+pv[f[1]][2]+pv[f[2]][2],f]).sort((a,b)=>b[0]-a[0]);
    for(const [,f] of ordered){const [a,b,c]=f.map((i,k)=>k<3?pv[i]:null);
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=(b[2]-a[2])*sc,vx=c[0]-a[0],vy=c[1]-a[1],vz=(c[2]-a[2])*sc;
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,len=Math.hypot(nx,ny,nz)||1;
      const light=.61+.39*Math.abs((nx*.2+ny*.5+nz*.84)/len);
      ctx.fillStyle='rgb('+f[3].map(k=>Math.round(k*light)).join(',')+')';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.fill();
    }
  }
  function redraw(){tilt=Math.max(.12,Math.min(1.54,tilt));if(!queued){queued=true;requestAnimationFrame(draw);}}
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY];};
  canvas.onpointermove=e=>{if(last){angle+=(e.clientX-last[0])*.012;tilt+=(e.clientY-last[1])*.009;last=[e.clientX,e.clientY];redraw();}};
  canvas.onpointerup=canvas.onpointercancel=()=>last=null;
  canvas.onkeydown=e=>{const d={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(d){e.preventDefault();angle+=d[0];tilt+=d[1];redraw();}};
  const range=document.createElement('input');range.type='range';range.min='70';range.max='180';range.value='100';range.setAttribute('aria-label','Maket yakınlaştırma');range.oninput=()=>{zoom=Number(range.value)/100;redraw();};
  const label=document.createElement('label');label.textContent='Yakınlaştır ';label.append(range);stage.append(label);
  new ResizeObserver(redraw).observe(canvas);draw();
}
