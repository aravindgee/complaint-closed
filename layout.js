// Each district has a family of straight streets as a visual reference.
// Across them, a through road can cut diagonally or follow a single bend.
const straight=()=>0;
function diagonal(slope){
  return along=>{
    // Ease the outlying approaches back to parallel before the map edge.
    const excess=max(0,Math.abs(along)-18);
    const length=min(Math.abs(along),18)+4*Math.tanh(excess/4);
    return Math.sign(along)*length*slope;
  };
}
function sweep(start,end,shift){
  return along=>shift*T.MathUtils.smoothstep(along,start,end);
}
const marketApproach=sweep(2,22,3.3);
function canalBank(z){
  // Bow out alongside the water, meeting the original road at the bridge.
  if(z<=-16||z>=0)return 0;
  return 2.15*Math.sin(pi*z/16)**2;
}

// Profiles are ordered west to east for vertical roads, north to south
// for horizontal roads. A positive offset moves a road east or south.
const streetPlans=[
  // Anbu Nagar: regular school blocks with a diagonal boundary avenue.
  {axis:'x',roads:[sweep(1,19,1.8),straight,diagonal(-.16)]},
  // Bazaar Road: the shopping lanes turn to follow the main diagonal
  // at opposite ends of the bazaar, leaving room for the shop fronts.
  {axis:'z',roads:[x=>-marketApproach(-x),diagonal(.21),marketApproach]},
  // Eri Colony: canal frontage and a straight residential approach.
  {axis:'x',roads:[diagonal(-.12),canalBank,straight]},
  // Tech Corridor: a long spine intersected by a diagonal link road.
  {axis:'z',roads:[straight,diagonal(-.23),diagonal(-.07)]},
  // Harbour Street: square quay blocks and a curving lorry approach.
  {axis:'x',roads:[sweep(-11,10,3.35),straight,straight]}
];

// Apply the same map to paving, plots, moving traffic and complaint pins.
// Change the spacing in the land between roads, keeping each kerb parallel
// to its own centreline even when the street next to it runs at an angle.
function streetPoint(point){
  const {axis,roads}=streetPlans[neighbourhoodId];
  const centres=plans[neighbourhoodId][axis];
  const across=point[axis];
  const along=axis==='x'?point.z:point.x;
  const side=across<0?0:2;
  const start=streetWidth(0)+1.24;
  const end=Math.abs(centres[side])-streetWidth(centres[side])-1.24;
  const weight=clamp((Math.abs(across)-start)/(end-start),0,1);
  point[axis]+=T.MathUtils.lerp(roads[1](along),roads[side](along),weight);
  return point;
}
function streetHeading(point,yaw){
  const dx=Math.sin(yaw)*.6,dz=Math.cos(yaw)*.6;
  const ahead=streetPoint(V(point.x+dx,0,point.z+dz));
  const behind=streetPoint(V(point.x-dx,0,point.z-dz));
  return Math.atan2(ahead.x-behind.x,ahead.z-behind.z);
}

// Subdivide long strips so both edges follow every bend. Small kerb tiles
// share a single mesh with the asphalt and markings for the whole district.
function streetSurface(){
  const vertices=[],colours=[],indices=[];
  function slab(parent,colourCode,x,y,z,w,h,d){
    parent.updateWorldMatrix(true,false);
    const colour=material(colourCode).color;
    const cols=Math.ceil(w/.95),rows=Math.ceil(d/.95);
    const start=vertices.length/3;
    for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
      const local=V(x+w*(i/cols-.5),y+h/2,z+d*(j/rows-.5));
      const p=streetPoint(local.applyMatrix4(parent.matrixWorld));
      vertices.push(p.x,p.y,p.z,p.x,p.y-h,p.z);
      colours.push(colour.r,colour.g,colour.b,colour.r,colour.g,colour.b);
    }
    const stride=2*(rows+1);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const a=start+i*stride+2*j,b=a+2,c=a+stride,d=c+2;
      indices.push(a,b,c,b,d,c);
      if(h<.03)continue;
      if(i===0)indices.push(a,a+1,b,b,a+1,b+1);
      if(i===cols-1)indices.push(c,d,c+1,d,d+1,c+1);
      if(j===0)indices.push(a,c,a+1,c,c+1,a+1);
      if(j===rows-1)indices.push(b,b+1,d,d,b+1,d+1);
    }
  }
  function finish(){
    const geometry=new T.BufferGeometry();
    geometry.setIndex(indices);
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,pavement);
    mesh.receiveShadow=true;
    mesh.userData.pavement=true;
    earth.add(mesh);
  }
  return {slab,finish};
}
const pavement=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9});
