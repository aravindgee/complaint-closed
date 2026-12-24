// Buildings are drawn in a standard lot, then fitted to each block's frontage.
function bungalow(g){
  const wall=pick([cream,0xffb276,0xd0edcc,0xf6b6a1]);
  box(g,wall,0,.74,0,3.45,1.48,2.85);
  for(const side of [-1,1]){
    box(g,glass,side*1.05,.81,1.44,.72,.71,.055);
    box(g,glass,side*1.74,.81,.25,.05,.66,.94);
    box(g,clay,0,1.83,side*.83,3.95,.19,1.89).rotation.x=side*.46;
    for(let i=-5;i<=5;i++)box(g,0xaf4328,i*.351,1.94,side*.83,.036,.055,1.89).rotation.x=side*.46;
    tube(g,cream,side*.8,.58,1.99,.071,1.16);
  }
  box(g,wood,0,.56,1.447,.63,1.12,.08);
  box(g,0xcc693e,0,1.21,1.86,1.98,.13,.89);
  box(g,cream,0,.08,1.89,1.98,.16,.88);
}
function officeTower(g,floors){
  const tint=pick([0x31709a,0x2f858c,0x3c587b]);
  const h=floors*1.06;
  box(g,tint,0,h/2,0,3.69,h,3.53);
  for(let i=0;i<=floors;i++)box(g,white,0,i*1.06,0,3.86,.143,3.73);
  for(let j=-2;j<=2;j++)for(const sign of [-1,1]){
    box(g,0x9fcee0,j*.76,h/2,sign*1.79,.06,h,.09);
    box(g,0x9fcee0,sign*1.86,h/2,j*.76,.09,h,.06);
  }
  box(g,iron,0,h+.3,0,2.15,.6,1.68);
  box(g,cream,0,1.03,2,2.1,.12,.74);
}
function warehouse(g){
  const roof=pick([0x437cac,0x378c97,0xc35a3d]);
  box(g,0xe0d3b8,0,.92,0,3.64,1.84,3.6);
  for(const side of [-1,1]){
    box(g,roof,side*.94,2.07,0,2.07,.14,3.98).rotation.z=-side*.29;
    box(g,slate,side*.85,.72,1.82,1.44,1.44,.05);
    for(let j=0;j<5;j++)box(g,iron,side*.85,.22+j*.24,1.86,1.44,.034,.06);
  }
}
function containers(g){
  for(let j=-1;j<=1;j++){
    const h=1+Math.floor(rand()*3);
    for(let n=0;n<h;n++){
      const c=pick([clay,amber,0x318ba3,0x208266]);
      box(g,c,j*1.29,n*.94+.47,0,1.21,.93,3.63);
      for(const side of [-1,1]){
        box(g,slate,j*1.29,n*.94+.46,1.82,.035,.87,.035);
        box(g,cream,j*1.29+side*.39,n*.94+.46,1.82,.045,.87,.035);
      }
    }
  }
}
function bazaar(g){
  for(const x of [-1.05,1.05])for(const z of [-1.05,1.05]){
    const stall=group(g,x,0,z);
    tube(stall,wood,0,.95,0,.06,1.9);
    tube(stall,pick([red,amber,green]),0,1.77,0,1.12,.42,.21,8);
    box(stall,wood,0,.34,0,1.69,.62,1.38);
    for(let i=0;i<5;i++)box(stall,pick([red,amber,cream]),i*.32-.64,.74,0,.3,.2,1.18);
  }
}
function openSpace(g){
  box(g,0x97c464,0,.008,0,4.58,.044,4.58);
  tree(g,1.1,1.1,1.28);
  if(rand()<.63)palm(g,-1,-.85,.88);
  else tree(g,-1.25,-1,1.09);
  box(g,0xf9e3a9,0,.04,0,.5,.04,4.58);
}
function shoreline(g,w,d,port,slab){
  slab(g,0x51b8c1,0,.02,0,w-.35,.1,d-.35);
  for(let i=0;i<61;i++)slab(g,0x9ee1da,(rand()-.5)*(w-1.5),.085,(rand()-.5)*(d-.6),.65,.014,.072);
  if(port){
    slab(g,0xb7ae98,0,.1,d/2-2,w,.26,4.2);
    const dock=streetPoint(V(g.position.x,0,g.position.z+d/2-2));
    freightCrane(earth,dock.x,dock.z);
    for(const x of [-4,0,4]){
      const pos=streetPoint(V(g.position.x+x,0,g.position.z-1.6));
      const boat=group(earth,pos.x,.14,pos.z,pi/2);
      box(boat,clay,0,.15,0,3.62,.3,1.25);
      box(boat,white,0,.33,0,3.7,.12,1.28);
      box(boat,blue,.42,.68,0,1.18,.61,1.06);
      post(boat,wood,[-.8,.24,0],[-.8,1.66,0],.04);
    }
  }else{
    for(let i=0;i<10;i++){
      const x=(rand()-.5)*(w-1);
      const pos=streetPoint(V(g.position.x+x,0,g.position.z+(rand()-.5)*(d-1)));
      tube(earth,leaf,pos.x,.09,pos.z,.39,.035,1,8);
    }
    for(const x of [-4,0,4]){
      const pos=streetPoint(V(g.position.x+x,0,g.position.z+d/2-.21));
      palm(earth,pos.x,pos.z,.87);
    }
  }
}
function fillLot(g,id,landmark,requireBuilding){
  if(landmark){
    if(id===0){
      building(g,0,0,0,2,null);
      nameboard(g,'ANBU SCHOOL','#146650',1.75,2.35);
    }else if(id===1)bazaar(g);
    else if(id===3){
      officeTower(g,5);
      nameboard(g,'TECH PARK','#114268',1.37,1.92);
    }
    return;
  }
  const chance=rand();
  if(!requireBuilding&&chance<[.19,.045,.29,.19,.16][id])return openSpace(g);
  if(id===0||id===2){
    const bungalowLimit=id===0 ? .54 : .72;
    if(chance<bungalowLimit)return bungalow(g);
    const floors=chance>.92?3:2;
    const shop=rand()<.22?Math.floor(rand()*shops.length):null;
    building(g,0,0,0,floors,shop);
    return;
  }
  if(!requireBuilding&&id===1&&chance<.23)return bazaar(g);
  if(id===3&&chance<.85)return officeTower(g,4+Math.floor(rand()*7));
  if(!requireBuilding&&id===4&&chance<.47)return containers(g);
  if(id===4&&chance<.84)return warehouse(g);
  const floors=1+Math.floor(rand()*(id===1?4:2));
  const shop=id===1||rand()<.36?Math.floor(rand()*shops.length):null;
  building(g,0,0,0,floors,shop);
}
// Fit rigid buildings to the local block axes. The footprint shrinks at
// oblique corners so the walls stay clear of the pavement.
function buildingPlot(x,z,w,d,yaw){
  const centre=streetPoint(V(x,0,z));
  const across=streetPoint(V(x+w/2,0,z)).sub(streetPoint(V(x-w/2,0,z)));
  const along=streetPoint(V(x,0,z+d/2)).sub(streetPoint(V(x,0,z-d/2)));
  const rotation=(Math.atan2(along.x,along.z)-Math.atan2(across.z,across.x))/2;
  const lot=group(earth,centre.x,0,centre.z,rotation);
  across.applyAxisAngle(V(0,1,0),-rotation);
  along.applyAxisAngle(V(0,1,0),-rotation);
  const width=min(5.9,across.x-Math.abs(along.x));
  const depth=min(5.9,along.z-Math.abs(across.z));
  const scale=min(width,depth)/4.72;
  lot.scale.set(min(width/4.72,scale*1.35),clamp(scale,.72,1.15),min(depth/4.72,scale*1.35));
  return group(lot,0,0,0,yaw);
}
function buildBlocks(id,slab){
  const plan=plans[id];
  const bounds=axis=>[-32,...axis,32].slice(1).map((end,i)=>{
    const start=i===0?-32:axis[i-1];
    const a=start+streetWidth(start)+1.27;
    const b=end-streetWidth(end)-1.27;
    return {mid:(a+b)/2,length:b-a};
  });
  const columns=bounds(plan.x), rows=bounds(plan.z);
  columns.forEach((column,x)=>rows.forEach((row,z)=>{
    const w=column.length,d=row.length;
    const central=x===1&&z===1;
    if(central&&(id===2||id===4)){
      return shoreline(group(earth,column.mid,0,row.mid),w,d,id===4,slab);
    }
    const pitch=[4.25,3.55,5.15,5.8,5][id];
    let nx=max(1,Math.round(w/pitch)),nz=max(1,Math.round(d/pitch));
    if(nx===1&&nz===1){
      if(w>=d)nx=2;
      else nz=2;
    }
    for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
      const mark=central&&a===nx-1&&b===nz-1;
      const yaw=mark?0:b===0?pi:b===nz-1?0:a===0?-pi/2:pi/2;
      const lot=buildingPlot(column.mid+w*((a+.5)/nx-.5),row.mid+d*((b+.5)/nz-.5),w/nx,d/nz,yaw);
      // Reserve opposite corners for real buildings. A market stall,
      // a stack of containers or a green space cannot fill either slot.
      const corner=(a===0&&b===nz-1)||(a===nx-1&&b===0);
      fillLot(lot,id,mark,corner);
    }
    if(id===0||id===2||id===3){
      const left=streetPoint(V(column.mid-w/2+.1,0,row.mid+d/2-.18));
      const right=streetPoint(V(column.mid+w/2-.11,0,row.mid-d/2+.1));
      palm(earth,left.x,left.z,.83);
      tree(earth,right.x,right.z,1);
    }
  }));
}
