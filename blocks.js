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
function shoreline(g,w,d,port){
  box(g,0x51b8c1,0,.02,0,w-.35,.1,d-.35);
  for(let i=0;i<61;i++)box(g,0x9ee1da,(rand()-.5)*(w-1.5),.085,(rand()-.5)*(d-.6),.65,.014,.072);
  if(port){
    box(g,0xb7ae98,0,.1,d/2-2,w,.26,4.2);
    freightCrane(g,0,d/2-2);
    for(const x of [-4,0,4]){
      const boat=group(g,x,.14,-1.6,pi/2);
      box(boat,clay,0,.15,0,3.62,.3,1.25);
      box(boat,white,0,.33,0,3.7,.12,1.28);
      box(boat,blue,.42,.68,0,1.18,.61,1.06);
      post(boat,wood,[-.8,.24,0],[-.8,1.66,0],.04);
    }
  }else{
    for(let i=0;i<10;i++){
      const x=(rand()-.5)*(w-1);
      tube(g,leaf,x,.09,(rand()-.5)*(d-1),.39,.035,1,8);
    }
    for(const x of [-4,0,4])palm(g,x,d/2-.21,.87);
  }
}
function fillLot(g,id,landmark){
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
  if(chance<[.34,.045,.58,.19,.16][id])return openSpace(g);
  if(id===0&&chance<.76||id===2&&chance<.94)return bungalow(g);
  if(id===1&&chance<.23)return bazaar(g);
  if(id===3&&chance<.85)return officeTower(g,4+Math.floor(rand()*7));
  if(id===4&&chance<.47)return containers(g);
  if(id===4&&chance<.84)return warehouse(g);
  const floors=1+Math.floor(rand()*(id===1?4:2));
  const shop=id===1||rand()<.36?Math.floor(rand()*shops.length):null;
  building(g,0,0,0,floors,shop);
}
function buildBlocks(id){
  const plan=plans[id];
  const bounds=axis=>[-32,...axis,32].slice(1).map((end,i)=>{
    const start=i===0?-32:axis[i-1];
    const a=start+streetWidth(start)+1.27;
    const b=end-streetWidth(end)-1.27;
    return {mid:(a+b)/2,length:b-a};
  });
  const columns=bounds(plan.x), rows=bounds(plan.z);
  columns.forEach((column,x)=>rows.forEach((row,z)=>{
    const block=group(earth,column.mid,0,row.mid);
    const w=column.length,d=row.length;
    const central=x===1&&z===1;
    if(central&&(id===2||id===4))return shoreline(block,w,d,id===4);
    const pitch=[5,3.55,6,5.8,5][id];
    const nx=max(1,Math.round(w/pitch)),nz=max(1,Math.round(d/pitch));
    for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
      const mark=central&&a===nx-1&&b===nz-1;
      const yaw=mark?0:b===0?pi:b===nz-1?0:a===0?-pi/2:pi/2;
      const lot=group(block,w*((a+.5)/nx-.5),0,d*((b+.5)/nz-.5),yaw);
      const scale=min(w/nx,d/nz,5.9)/4.72;
      lot.scale.set(scale,min(1.15,scale),scale);
      fillLot(lot,id,mark);
    }
    if(id===0||id===2||id===3){
      palm(block,-w/2+.1,d/2-.18,.83);
      tree(block,w/2-.11,-d/2+.1,1);
    }
  }));
}
