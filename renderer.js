const T=THREE,pi=Math.PI,V=(...v)=>new T.Vector3(...v);
const renderer=new T.WebGLRenderer({canvas:$('#city'),antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setClearColor(0xadd8dc);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-25,25,15,-15,.1,240);
scene.fog=new T.Fog(0xc6e4de,97,142);
const sun=new T.DirectionalLight(0xfff2d8,2.26);
sun.position.set(-24,42,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-35,right:35,bottom:-35,top:35,near:1,far:120});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.021;sun.shadow.bias=-.00035;
const hemi=new T.HemisphereLight(0xfffaff,0xbfe2ff,1.91);
scene.add(sun,hemi);
const unit=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),palette=new Map(),cyls=new Map();
let seed=415;
function rand(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
const pick=a=>a[Math.floor(rand()*a.length)];
function group(g,x=0,y=0,z=0,a=0){const o=new T.Group();g.add(o);o.position.set(x,y,z);o.rotation.y=a;return o}
function material(c){
 if(!palette.has(c))palette.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.86}));
 return palette.get(c);
}
function piece(g,shape,c,x,y,z,w,h,d){
 const obj=new T.Mesh(shape,c.isMaterial?c:material(c));
 obj.position.set(x,y,z);obj.scale.set(w,h,d);g.add(obj);obj.receiveShadow=true;obj.castShadow=h>.07;return obj;
}
const box=(g,c,x,y,z,w,h,d)=>piece(g,unit,c,x,y,z,w,h,d);
function tube(g,c,x,y,z,r,h,top=1,n=14){
 const key=top+','+n;if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(top,1,1,n));
 return piece(g,cyls.get(key),c,x,y,z,r,h,r);
}
function post(g,c,a,b,r){
 const p=V(...a),q=V(...b),mid=p.clone().lerp(q,.5),v=q.sub(p);
 const o=tube(g,c,...mid.toArray(),r,v.length(),1,6);
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o;
}
function batch(g){
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),sets=new Map();
 g.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.userData.motion)return;
  const key=[o.geometry.id,o.material.id,o.castShadow].join('/');
  if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o)
 });
 for(const list of sets.values()){
  if(list.length<2)continue;
  const o=list[0],m=new T.InstancedMesh(o.geometry,o.material,list.length);
  m.castShadow=o.castShadow;m.receiveShadow=true;
  list.forEach((v,i)=>{m.setMatrixAt(i,inv.clone().multiply(v.matrixWorld));v.removeFromParent()});g.add(m)
 }
}
function remove(g){g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.removeFromParent()}
const white=0xf7faf2,slate=0x354761,glass=0x266380,blue=0x489ad8,cyan=0x6ce1e7,clay=0xd15c3e,cream=0xffe7b1,amber=0xffb536,green=0x54a572,red=0xe85347,iron=0x72889b,wood=0x995634,ink=0x233551;
const lantern=new T.MeshBasicMaterial({color:0xffed94});
function tree(g,x,z,k=1,pine=false){
 const a=group(g,x,0,z);a.scale.setScalar(k);
 tube(a,wood,0,.48,0,.102,.96,.77,6);
 if(pine){
  for(let i=0;i<3;i++)tube(a,[0x287462,0x338464,0x4ca266][i],0,.92+i*.41,0,.61-i*.1,1.03,.015,7);
 }else{
  const c=pick([0x7eb844,0x96c449,0x4f9d56,0x77b54b,0xe2a236]);
  for(let j=0;j<4;j++)piece(a,ball,c,.32*Math.cos(j*2),1.05+.19*j,.28*Math.sin(j*2),.61,.68,.58);
 }
}
function truck(g,x,z,c,dir,kind){
 const a=group(g,x,.08,z,dir);
 box(a,c,0,.21,0,.59,.227,1.1);
 box(a,glass,0,.365,0,.52,.24,.64);box(a,c,0,.49,0,.55,.052,.65);
 for(const s of [-1,1])for(const k of [-1,1]){
  box(a,ink,s*.27,.114,k*.36,.11,.21,.22);
  box(a,k===-1?cream:red,s*.184,.222,k*.55,.105,.07,.035)
 }
 if(kind)box(a,white,0,.437,.25,.614,.54,.78);
 return a;
}
let focus=V(0,0,0),angle=.54,zoom=1,span=32,anim=0;
function position(){
 const ratio=innerWidth/innerHeight;
 span=max(35,28/ratio)/zoom;
 camera.left=-span*ratio/2;camera.right=span*ratio/2;camera.top=span/2;camera.bottom=-span/2;
 const target=focus.clone();target.y=.55;
 camera.position.copy(target).add(V(Math.sin(angle)*63,66,Math.cos(angle)*63));
 camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();

 if(typeof updateMarker==='function')updateMarker();
}
function resize(){
 renderer.setPixelRatio(min(devicePixelRatio||1,innerWidth<640?2:1.4,1820/innerWidth));renderer.setSize(innerWidth,innerHeight,false);position();
}
function pan(x,y){
 focus.x=clamp(focus.x+(x*Math.cos(angle)+y*Math.sin(angle))*span/innerHeight,-24,24);
 focus.z=clamp(focus.z+(-x*Math.sin(angle)+y*Math.cos(angle))*span/innerHeight,-24,24);position();
}
function dolly(factor){zoom=clamp(zoom*factor,.68,3.9);position()}
function walker(id){
 const g=group(scene);
 const {skin,coat,hair,style,details}=appearances[id];
 const top=["beanie","scarf","cap"].includes(style)?coat:hair;
  box(g,coat,0,.335,0,.255,.34,.217);
  for(const side of [-1,1]){
   box(g,ink,.063*side,.108,0,.103,.215,.132);
   box(g,coat,.151*side,.34,0,.083,.275,.15);
  }
  box(g,skin,0,.595,0,.231,.226,.235);
  if(style!=='receding')box(g,top,0,.733,0,.26,.105,.256);
  if(style==='cap')box(g,coat,0,.71,.115,.298,.054,.132);
  if(style==='bun')box(g,hair,0,.79,-.09,.14,.12,.13);
  if(['wave','scarf','bob'].includes(style))box(g,top,0,.59,-.102,.27,.24,.086);
  if(details.includes('beard'))box(g,hair,0,.505,.062,.223,.085,.138);
 return g;
}
function freightCrane(parent,x,z){
 const g=group(parent,x,0,z);
 for(const s of [-1,1]){
  for(const t of [-1,1])post(g,amber,[s*1.43,0,t*1.11],[s*.69,4.61,t*.7],.134);
  box(g,slate,s*1.43,.26,0,.65,.52,2.95);
  box(g,amber,1.59,4.66,s*.69,8.2,.32,.24);
  post(g,slate,[-.79,7,s*.66],[5.66,4.66,s*.69],.045);
  post(g,amber,[-.79,4.67,s*.66],[-.79,7,s*.66],.121);
  post(g,ink,[4.58,4.63,s*.49],[4.58,2.47,s*.49],.043);
 }
 box(g,red,4.58,2.48,0,.77,.25,1.42);
 box(g,glass,.97,4.12,0,.84,.87,1.3);
}
