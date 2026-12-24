// Offsets along each street at seven-unit intervals. Adjacent streets share
// some turns, but their different alignments leave irregular building plots.
const alignments=[
  [1,-1.1,-2.5,.4,0,2.5,.2,-1.7,-1.1],
  [-2,.1,2.2,2,0,-.8,1.9,.1,2],
  [1.3,2.2,-.3,-1.5,0,-1.9,-2.4,.5,1.7],
  [-2.1,.8,1.2,-1.8,0,1.6,-.6,.4,2.5],
  [1.8,.1,-1.1,1.7,0,.4,2.6,1,-1.8],
  [.3,-2.1,.6,1.6,0,2.3,1.7,-1.1,-1.7]
];
const streetPlans=[
  {vertical:[2,0,5],horizontal:[4,1,3],strength:1},
  {vertical:[5,3,2],horizontal:[0,4,1],strength:.82},
  {vertical:[3,2,4],horizontal:[1,0,5],strength:1.05},
  {vertical:[4,1,0],horizontal:[5,2,3],strength:.75},
  {vertical:[0,5,1],horizontal:[2,3,4],strength:.92}
];

function bend(profile,along){
  const knots=alignments[profile];
  const point=clamp(along/7+4,0,knots.length-1);
  const i=Math.round(point);
  const distance=point-i;
  const incoming=knots[i]-knots[max(0,i-1)];
  const outgoing=knots[min(knots.length-1,i+1)]-knots[i];
  // Round off the elbow over the last fifth of each straight approach.
  const radius=.2;
  if(distance<=-radius)return knots[i]+distance*incoming;
  if(distance>=radius)return knots[i]+distance*outgoing;
  const transition=(distance+radius)**2/(4*radius);
  return knots[i]+distance*incoming+transition*(outgoing-incoming);
}
function offsetAt(roads,profiles,across,along){
  const side=across<0?0:2;
  const weight=clamp(across/roads[side],0,1);
  return T.MathUtils.lerp(bend(profiles[1],along),bend(profiles[side],along),weight);
}
// Keep simulation addresses in the original street coordinates. Apply the
// same continuous mapping to the ground, pedestrians, vehicles and pins.
function streetPoint(point){
  const {x,z}=point;
  const plan=plans[neighbourhoodId];
  const alignment=streetPlans[neighbourhoodId];
  point.x+=alignment.strength*offsetAt(plan.x,alignment.vertical,x,z);
  point.z+=alignment.strength*offsetAt(plan.z,alignment.horizontal,z,x);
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
