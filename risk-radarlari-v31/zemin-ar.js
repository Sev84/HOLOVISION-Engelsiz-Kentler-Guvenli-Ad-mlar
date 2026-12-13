export async function groundAR(button,getBand,note){
  const session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test']});
  let renderer,source,group;button.disabled=true;
  session.addEventListener('end',()=>{source?.cancel();renderer?.setAnimationLoop(null);group?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer?.dispose();button.disabled=false});
  try{
    const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
    renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.xr.enabled=true;
    renderer.xr.setReferenceSpaceType('local');await renderer.xr.setSession(session);
    source=await session.requestHitTestSource({space:await session.requestReferenceSpace('viewer')});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera();group=new T.Group();group.matrixAutoUpdate=false;scene.add(group);
    const colors=[0xf35a61,0xff9b48,0xf1d55b,0x73ce98];
    for(let i=0;i<4;i++){const r=.13*(i+1);const ring=new T.Mesh(new T.RingGeometry(r-.012,r,80),new T.MeshBasicMaterial({color:colors[i],side:T.DoubleSide,transparent:true}));ring.rotation.x=-Math.PI/2;group.add(ring)}
    let pinned=false;group.visible=false;session.addEventListener('select',()=>{if(group.visible)pinned=!pinned});
    renderer.setAnimationLoop((_,frame)=>{if(!frame)return;if(!pinned){const hit=frame.getHitTestResults(source)[0];const pose=hit?.getPose(renderer.xr.getReferenceSpace());group.visible=!!pose;if(pose)group.matrix.fromArray(pose.transform.matrix)}
      group.children.forEach((o,i)=>{o.material.opacity=i===getBand()?1:.55});renderer.render(scene,camera)});
    note.textContent='Zemin bulunduğunda minyatür eğitim yayları görünür. Dokunarak sabitleyin.';
  }catch(e){await session.end();throw e}
}
