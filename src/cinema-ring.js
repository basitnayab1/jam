import * as THREE from './assets/vendor/three.module.js';

// Adapted from the owner's hardware-ring-sample; movie textures and controls are local.
export function createMovieRing({host,movies,reduced,isPaused,onSelect}) {
 const canvas=host.querySelector('.movie-ring-canvas');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,100);
 const ring=new THREE.Group();scene.add(ring);
 const items=[...movies,...movies];
 const N=items.length,R=4.2,STEP=Math.PI*2/N,SPAN=STEP*.955,CARD_H=(Math.PI*2*R/N)*1.45,TWIST=34*Math.PI/180,TILT=15*Math.PI/180;
 const cards=[],ray=new THREE.Raycaster(),pointer=new THREE.Vector2(9,9);
 let angle=0,target=null,velocity=0,dragging=false,lastX=0,moved=0,pointerId=null,hovered=-1,visible=false,raf=0,last=0,shown=-1,dirty=true,lost=false;
 function round(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
 function texture(movie,image){
  const c=document.createElement('canvas');c.width=500;c.height=750;const ctx=c.getContext('2d');
  round(ctx,3,3,494,744,25);ctx.save();ctx.clip();ctx.fillStyle='#101b22';ctx.fillRect(0,0,500,750);
  if(image)ctx.drawImage(image,0,0,500,750);
  else{ctx.fillStyle='#c4f45c';ctx.font='bold 26px sans-serif';ctx.fillText(movie.title,25,360,450);}
  ctx.restore();round(ctx,3,3,494,744,25);ctx.strokeStyle='rgba(196,244,92,.62)';ctx.lineWidth=3;ctx.stroke();
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return map;
 }
 items.forEach((movie,i)=>{
  const g=new THREE.PlaneGeometry(1,1,28,1),pos=g.attributes.position,coords=new Float32Array(pos.count*2);
  for(let j=0;j<pos.count;j++){coords[j*2]=pos.getX(j)+.5;coords[j*2+1]=pos.getY(j);}
  const backG=new THREE.BufferGeometry();backG.setAttribute('position',pos);const uv=g.attributes.uv.clone();
  for(let j=0;j<uv.count;j++)uv.setX(j,1-uv.getX(j));backG.setAttribute('uv',uv);backG.setIndex(g.index);
  const front=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.5,side:THREE.FrontSide});
  const back=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.5,side:THREE.BackSide});
  const meshes=[new THREE.Mesh(g,front),new THREE.Mesh(backG,back)];meshes.forEach(mesh=>{mesh.userData.index=i;mesh.frustumCulled=false;ring.add(mesh);});
  const set=image=>{const old=front.map;front.map=back.map=texture(movie,image);front.needsUpdate=back.needsUpdate=true;old?.dispose();dirty=true;start();};
  set(null);const image=new Image();image.onload=()=>set(image);image.src=new URL(`./assets/movies/${movie.id}.webp`,import.meta.url).href;
  cards.push({g,backG,coords,base:i*STEP,front,back,meshes});
 });
 function layout(){
  for(const card of cards){const pos=card.g.attributes.position;
   for(let j=0;j<pos.count;j++){
    const u=card.coords[j*2],v=card.coords[j*2+1],phi=card.base+angle+(u-.5)*SPAN,sx=Math.sin(phi),cz=Math.cos(phi),lean=TWIST*sx*sx,wave=R*.09*Math.sin(2*phi+.6),h=v*CARD_H;
    pos.setXYZ(j,R*sx+h*Math.sin(lean)*sx,wave+h*Math.cos(lean),R*cz+h*Math.sin(lean)*cz);
   }
   pos.needsUpdate=true;card.g.computeBoundingSphere();card.backG.boundingSphere=card.g.boundingSphere;
  }
 }
 const point=new THREE.Vector3();
 function fit(){
  ring.position.set(0,0,0);ring.updateMatrixWorld(true);
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const card of cards){const pos=card.g.attributes.position;for(let j=0;j<pos.count;j++){
   point.fromBufferAttribute(pos,j).applyMatrix4(ring.matrixWorld).project(camera);minX=Math.min(minX,point.x);maxX=Math.max(maxX,point.x);minY=Math.min(minY,point.y);maxY=Math.max(maxY,point.y);
  }}
  const halfH=Math.tan(camera.fov*Math.PI/360)*R*3;
  ring.position.x=-((minX+maxX)/2)*halfH*camera.aspect;ring.position.y=-((minY+maxY)/2)*halfH;
  const ratio=host.clientWidth<640?.62/((maxY-minY)/2):Math.min(.86/((maxX-minX)/2),.82/((maxY-minY)/2));
  camera.fov=2*Math.atan(Math.tan(camera.fov*Math.PI/360)/ratio)*180/Math.PI;camera.updateProjectionMatrix();
 }
 function resize(){
  const {width,height}=host.getBoundingClientRect();if(!width||!height)return;
  renderer.setSize(width,height,false);camera.aspect=width/height;camera.fov=45;camera.position.set(0,0,R*3);camera.lookAt(0,0,0);camera.updateProjectionMatrix();ring.rotation.x=TILT;layout();for(let i=0;i<3;i++)fit();dirty=true;start();
 }
 function nearest(){let best=0,distance=Infinity;for(let i=0;i<N;i++){const d=Math.abs(Math.atan2(Math.sin(i*STEP+angle),Math.cos(i*STEP+angle)));if(d<distance){distance=d;best=i;}}return best;}
 function announce(manual=false){const index=nearest();if(index!==shown||manual){shown=index;onSelect(index%movies.length,manual);}}
 function paint(time){
  raf=0;if(!visible||document.hidden||lost)return;
  const dt=Math.min(.05,(time-(last||time))/1000);last=time;
  const moving=!isPaused()&&!reduced.matches;
  if(target!==null){const diff=target-angle;angle+=diff*Math.min(1,dt*9);if(Math.abs(diff)<.001){angle=target;target=null;}dirty=true;}
  else if(!dragging&&moving){velocity*=Math.pow(.05,dt);angle+=(velocity+.10)*dt;dirty=true;}
  if(dirty||dragging){
   ring.rotation.x=TILT+(moving?Math.sin(time*.0004)*.025:0);ring.rotation.z=moving?Math.sin(time*.0003)*.02:0;layout();
   ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(cards.flatMap(c=>c.meshes),false)[0];hovered=hit?hit.object.userData.index:-1;
   canvas.classList.toggle('is-hovering',hovered>=0);
   cards.forEach((card,i)=>{const light=.84+.16*((Math.cos(i*STEP+angle)+1)/2);card.front.color.setScalar(i===hovered?1:light);card.back.color.setScalar(light*.85);});
   announce();renderer.render(scene,camera);dirty=false;
  }
  if(moving||dragging||target!==null)raf=requestAnimationFrame(paint);
 }
 function start(){if(!raf&&visible&&!document.hidden&&!lost){last=0;raf=requestAnimationFrame(paint);}}
 function select(index,snap=false){
  const choices=[index,index+movies.length].map(i=>{const wanted=-i*STEP;return Math.atan2(Math.sin(wanted-angle),Math.cos(wanted-angle));});
  const diff=choices.sort((a,b)=>Math.abs(a)-Math.abs(b))[0];velocity=0;
  if(snap||reduced.matches){angle+=diff;target=null;dirty=true;}else target=angle+diff;
  shown=-1;start();
 }
 canvas.addEventListener('pointerdown',event=>{if(event.button!==0)return;dragging=true;lastX=event.clientX;moved=0;pointerId=event.pointerId;target=null;canvas.setPointerCapture(event.pointerId);canvas.classList.add('is-dragging');start();});
 canvas.addEventListener('pointermove',event=>{const rect=canvas.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);if(dragging){const dx=event.clientX-lastX;lastX=event.clientX;moved+=Math.abs(dx);angle+=dx*.005;velocity=reduced.matches?0:dx*.005*60;}dirty=true;start();});
 const end=event=>{if(!dragging)return;dragging=false;canvas.classList.remove('is-dragging');if(pointerId!==null&&canvas.hasPointerCapture(pointerId))canvas.releasePointerCapture(pointerId);if(event.type==='pointerup'&&moved<7&&hovered>=0){select(hovered);onSelect(hovered%movies.length,true);}else announce(true);dirty=true;start();};
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 canvas.addEventListener('pointerleave',()=>{pointer.set(9,9);dirty=true;start();});
 host.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();let index=nearest()%movies.length;index=event.key==='Home'?0:event.key==='End'?movies.length-1:(index+(event.key==='ArrowRight'?1:-1)+movies.length)%movies.length;select(index);onSelect(index,true);});
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0;host.classList.remove('ring-ready');host.querySelectorAll('.deck-card').forEach(e=>e.hidden=false);});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;host.classList.add('ring-ready');host.querySelectorAll('.deck-card').forEach(e=>e.hidden=true);dirty=true;resize();});
 new ResizeObserver(resize).observe(host);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){dirty=true;start();}else{cancelAnimationFrame(raf);raf=0;}},{threshold:0}).observe(host);
 host.classList.add('ring-ready');host.querySelectorAll('.deck-card').forEach(e=>e.hidden=true);resize();
 return {select,refresh(){dirty=true;start();}};
}
