const earth=group(scene);
const crowd=[], traffic=[], signs=new Map();
const asphalt=0x505963, kerb=0xe5c99d, leaf=0x389764;
const widths=[2.05,1.95,2,2.4,2.25];
let roadWidth, streets, neighbourhoodId=-1;
const turn=type=>type*pi/2;
function address(type,x,y,z){
  return V(x,y,z).applyAxisAngle(V(0,1,0),turn(type));
}
function nameboard(g,text,colour,y,z){
  const key=text+colour;
  if(!signs.has(key)){
    const canvas=document.createElement('canvas');
    canvas.width=512;
    canvas.height=96;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=colour;
    ctx.fillRect(0,0,512,96);
    ctx.fillStyle='#fff5d9';
    ctx.textAlign='center';
    ctx.font='900 64px sans-serif';
    ctx.fillText(text,256,71,490);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    signs.set(key,new T.MeshBasicMaterial({map}));
  }
  box(g,signs.get(key),0,y,z,3.26,.62,.045);
}
function palm(g,x,z,scale=1){
  const trunk=group(g,x,0,z);
  trunk.scale.setScalar(scale);
  post(trunk,0x94653f,[0,0,0],[.28,3.25,0],.114);
  for(let n=0;n<9;n++){
    const branch=group(trunk,.28,3.18,0,n*2.4);
    const c=[0x379453,0x74b837,0x268454][n%3];
    const shape=piece(branch,ball,c,0,.19,.57,.31,.115,.92);
    shape.rotation.x=-.36;
    piece(branch,ball,c,0,.14,1.33,.26,.09,.57).rotation.x=.54;
  }
  for(let i=-1;i<=1;i++)tube(trunk,0xb48028,.2*i+.28,3,.14,.136,.24);
}
const shops=[
  ['மலர் • FLOWERS','#ac3456'],['TEA KADAI','#087766'],['ANBU STORES','#236493'],
  ['பால் • MILK','#3175ad'],['HOT CHIPS','#bd4528'],['MEDICALS +','#17836b'],
  ['TIFFIN ROOM','#b93d25'],['BOOKS','#7363a6']
];
function building(g,x,z,yaw,levels,shop){
  const home=group(g,x,0,z,yaw);
  const colour=pick([0xffb479,0xf9db92,0xf48f73,0x7bcfc3,0xffeacf,0xf7b2ab,0x82c3dd]);
  const height=levels*1.43+.8;
  box(home,colour,0,height/2,0,3.65,height,3.55);
  for(let level=0;level<levels;level++){
    const y=level*1.43+.75;
    for(const side of [-1,1]){
      box(home,glass,1.834*side,y,.4,.05,.72,.95);
      box(home,cream,1.91*side,y+.42,.4,.26,.09,1.18);
      box(home,glass,side*.88,y,1.79,1.16,.87,.06);
      box(home,white,side*.88,y,1.835,.056,.86,.054);
      box(home,glass,side*.88,y,-1.79,.8,.61,.04);
    }
    if(level>0){
      box(home,cream,0,y-.49,1.97,3.81,.125,.63);
      box(home,white,0,y-.15,2.25,3.68,.055,.046);
      for(let j=-6;j<=6;j++)box(home,wood,j*.3,y-.31,2.25,.03,.33,.03);
    }
  }
  box(home,cream,0,height-.07,0,3.88,.23,3.78);
  box(home,0xc49878,0,height+.04,0,3.47,.06,3.36);
  box(home,colour,-.98,height+.38,-.95,1.26,.75,1.34);
  box(home,cream,-.98,height+.79,-.95,1.39,.1,1.47);
  const tank=pick([0x2c3543,0x318cad,0x2c3543]);
  tube(home,tank,.93,height+.49,-.8,.47,.85);
  for(const y of [.21,.59,.89])tube(home,slate,.93,height+y,-.8,.49,.042);
  tube(home,tank,.93,height+.98,-.8,.26,.125);
  if(shop!==null){
    nameboard(home,...shops[shop],1.78,levels>1?2.34:1.84);
    const stripe=pick([red,amber,0x009b89,0x378ad0]);
    for(let i=-5;i<=5;i++){
      const c=i%2?stripe:white;
      box(home,c,i*.32,1.37,2.04,.321,.085,.65).rotation.x=.29;
      box(home,c,i*.32,1.22,2.33,.321,.16,.06);
    }
    box(home,wood,0,.31,2,2.89,.59,.37);
    for(let j=-3;j<4;j++)box(home,pick([leaf,amber,red,cream]),j*.39,.67,2,.34,.17,.34);
  }else{
    box(home,wood,0,.67,1.84,.62,1.34,.06);
    box(home,cream,0,1.41,1.93,3.83,.14,.47);
  }
}
function rickshaw(){
  const auto=group(scene);
  box(auto,amber,0,.34,0,.69,.42,1.06);
  box(auto,ink,0,.68,.18,.7,.45,.69);
  box(auto,0x38535a,0,.68,-.39,.61,.4,.044).rotation.x=.19;
  box(auto,ink,0,.93,.03,.76,.13,1);
  box(auto,amber,0,.83,-.429,.68,.14,.08);
  box(auto,cream,0,.38,-.56,.19,.14,.048);
  box(auto,ink,0,.14,-.49,.13,.28,.27);
  for(const side of [-1,1]){
    box(auto,ink,side*.34,.15,.31,.12,.29,.29);
    box(auto,amber,side*.35,.61,-.06,.052,.41,.05);
  }
  return auto;
}
function bus(){
  const vehicle=group(scene);
  box(vehicle,0xb53933,0,.53,0,1,.78,2.78);
  box(vehicle,cream,0,.96,0,1.01,.63,2.8);
  box(vehicle,glass,0,1,-1.415,.9,.39,.04);
  box(vehicle,white,0,1.3,0,1.08,.13,2.85);
  for(const side of [-1,1]){
    for(let i=-2;i<=2;i++)box(vehicle,glass,.51*side,.99,.53*i,.04,.36,.45);
    for(const end of [-1,1])box(vehicle,ink,.46*side,.2,.9*end,.15,.38,.39);
    box(vehicle,cream,.34*side,.46,-1.4,.19,.12,.06);
  }
  return vehicle;
}
function lamp(g,x,z){
  tube(g,slate,x,1.47,z,.048,2.85);
  tube(g,slate,x,.43,z,.108,.72);
  box(g,slate,x-Math.sign(x)*.26,2.89,z,.65,.08,.088);
  box(g,cream,x-Math.sign(x)*.58,2.84,z,.48,.14,.23);
}
function landmark(id,side,edge){
  const plaza=group(side,edge+2.75,0,edge+2.75,pi);
  if(id===0){
    building(plaza,0,0,0,2,null);
    nameboard(plaza,'ANBU SCHOOL','#146650',1.75,2.35);
    for(const x of [-1,1]){
      box(plaza,0xf1ac31,x,.435,2.27,1.24,.87,.25);
      box(plaza,cream,x,.88,2.27,1.34,.13,.32);
    }
  }else if(id===1){
    for(const x of [-1.28,1.28])for(const z of [-1.28,1.28]){
      const stall=group(plaza,x,0,z);
      tube(stall,wood,0,.95,0,.06,1.9);
      tube(stall,pick([red,amber,green]),0,1.77,0,1.33,.42,.21,8);
      box(stall,wood,0,.34,0,1.69,.62,1.38);
      for(let i=0;i<5;i++)box(stall,pick([red,amber,cream]),i*.32-.64,.74,0,.3,.2,1.18);
    }
  }else if(id===3){
    box(plaza,glass,0,2.67,0,4.64,5.34,4.6);
    for(let n=0;n<6;n++)box(plaza,white,0,n+0.33,0,4.82,.135,4.8);
    nameboard(plaza,'TECH PARK','#114268',1.37,2.39);
  }else{
    const water=group(side,edge+9.7,0,edge+9.7);
    box(water,0x54c1c9,0,.07,0,18.45,.08,18.45);
    for(let i=0;i<95;i++)box(water,0xa2e5da,rand()*18-9,.13,rand()*18-9,.66,.015,.07);
    if(id===4){
      box(side,0xb7ae98,edge+3,.15,edge+2.6,6,.28,5.14);
      freightCrane(-edge-3,-edge-2.6);
    }
    for(let i=0;i<5;i++){
      const boat=group(water,rand()*7,.17,rand()*13-6,rand()*pi);
      box(boat,clay,0,.12,0,2.3,.28,.82);
      box(boat,white,0,.26,0,2.25,.11,.85);
      box(boat,blue,.32,.48,0,.8,.42,.72);
    }
  }
}
function buildBlock(id,corner){
  const side=group(earth,0,0,0,turn(corner));
  const edge=roadWidth+1.27;
  if(corner===2)landmark(id,side,edge);
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    const x=edge+2.64+col*4.8, z=edge+2.64+row*4.8;
    if(corner===2&&(id===2||id===4||col+row===0))continue;
    const park=(col===1&&row===0&&corner===0)||(rand()<.22&&col+row>0);
    if(park){
      box(side,0x9cc962,x,.04,z,4.6,.08,4.6);
      tree(side,x+1,z+1,1.5);
      palm(side,x-1,z-.6,1.2);
      continue;
    }
    const yaw=col===0&&row>0?-pi/2:pi;
    const levels=id===3?pick([2,3,4,6]):pick([1,1,2,2,3]);
    const stall=(row===0||col===0)&&(id===1||rand()<.61);
    building(side,x,z,yaw,corner===0?1:levels,stall?Math.floor(rand()*shops.length):null);
  }
  for(let i=0;i<5;i++){
    const z=edge+.6+i*4.7;
    const plant=i%2?tree:palm;
    plant(side,edge+.16,z,.85+rand()*.4);
    if(i)tree(side,z,edge+.27,.95+rand()*.35);
  }
  lamp(side,roadWidth+.92,roadWidth+2.14);
  lamp(side,roadWidth+.92,roadWidth+11);
}
function buildTown(id){
  if(neighbourhoodId===id)return;
  neighbourhoodId=id;
  roadWidth=widths[id];
  seed=415+id*837;
  earth.traverse(obj=>{if(obj.isInstancedMesh)obj.dispose()});
  earth.clear();
  for(const object of [...crowd,...traffic])remove(object);
  crowd.length=traffic.length=0;
  box(earth,0xdabe8d,0,-.18,0,115,.34,115);
  for(let i=0;i<4;i++)buildBlock(id,i);
  for(let i=0;i<16;i++){
    const car=i%7===0?bus():i%3===1?rickshaw():truck(scene,0,0,pick([red,blue,cream,white]),0,id===4);
    car.scale.setScalar(1.17);
    traffic.push(car);
    const citizen=walker(residentAt(i));
    citizen.scale.setScalar(1.16);
    crowd.push(citizen);
  }
  batch(earth);
}
function residentAt(i){
  return state.sites[state.site][i%4].person;
}
function buildRoads(){
  if(streets)remove(streets);
  streets=group(scene);
  const w=roadWidth;
  const jobs=state.sites[state.site];
  box(streets,asphalt,0,0,0,w*2,.1,w*2);
  for(let i=0;i<4;i++){
    const arm=group(streets,0,0,0,turn(i));
    const fixed=jobs[i].life>0;
    const lasting=fixed&&jobs[i].lasting;
    box(arm,i===0&&lasting?0x384451:asphalt,0,0,w+14,w*2,.1,28);
    for(let j=0;j<17;j++)box(arm,cream,0,.06,w+1.85+j*1.55,.075,.012,.82);
    for(const side of [-1,1]){
      box(arm,white,side*(w-.17),.06,w+14,.05,.01,28);
      box(arm,kerb,side*(w+.62),.083,w+14,1.24,.18,28);
      for(let j=0;j<27;j++){
        box(arm,j%2?0x353d44:0xfaf3d4,side*(w+.06),.133,w+.52+j,.12,.15,.98);
        box(arm,0xbba47d,side*(w+.63),.175,w+j,.94,.01,.022);
      }
    }
    if(i===0&&!lasting){
      for(const [x,z,r] of [[-.64,5.1,.57],[-1.07,6.36,.27],[.64,4.5,.37],[-.21,4.12,.15]]){
        if(fixed){
          box(arm,0x414a51,x,.066,z,2*r,.02,2*r);
          continue;
        }
        tube(arm,0x8e765e,x,.061,z,r,.016,1,8);
        tube(arm,0x29323b,x,.073,z,r*.79,.015,1,8);
      }
    }
    if(i===1){
      if(!fixed){
        if(jobs[i].banner){
          for(const z of [4,6])tube(arm,wood,-w-.47,1.6,z,.056,3);
          const sign=group(arm,-w-.47,2.36,5,-pi/2);
          box(sign,0xd05239,0,0,0,3.35,1.36,.05);
          nameboard(sign,'HAPPY 68th!','#d05239',0,.05);
        }else{
          truck(arm,-w-.54,4.9,red,0,false).scale.setScalar(1.48);
          truck(arm,-w-.54,6.9,blue,pi,false).scale.setScalar(1.48);
        }
      }else if(lasting)for(let n=0;n<8;n++){
        tube(arm,ink,-w-.15,.44,3+n*.83,.083,.55);
        tube(arm,amber,-w-.15,.62,3+n*.83,.085,.089);
      }
    }
    if(i===2){
      for(let j=-4;j<=4;j++){
        if(fixed||j%3===0)box(arm,fixed?white:0x78828b,j*.388,.067,3.04,.221,.015,1.16);
      }
      if(lasting)for(const side of [-1,1]){
        tube(arm,slate,side*(w+.22),1,3,.054,1.76);
        box(arm,ink,side*(w+.22),1.84,3,.34,.66,.26);
        box(arm,0x69ef86,side*(w+.22),1.69,3,.23,.2,.3);
      }
    }
    if(i===3){
      if(lasting)box(arm,iron,-w+.07,.067,5.14,.54,.02,1.52);
      for(let n=0;n<10;n++)box(arm,ink,-w+.07,.071,4.6+n*.12,.41,.03,.075);
      if(!fixed){
        const wet=state.month%12>=9;
        for(let j=0;j<4;j++)tube(arm,wet?0x4198c2:0x65989b,-w+.55,.092,4.1+j*.64,wet?1.51:.71,.017,1,9);
        for(let j=0;j<8;j++)box(arm,[cream,leaf,wood][j%3],-w+.21,.17,4.6+j*.15,.19,.12,.16).rotation.y=j;
      }
    }
  }
  batch(streets);
}
function moveStreet(time){
  const jobs=state.sites[state.site];
  crowd.forEach((person,i)=>{
    const type=i%4;
    const phase=time*.19+i*1.54;
    const z=8.1+4.83*Math.sin(phase);
    const displaced=type===1&&!jobs[1].life&&i<8&&z>3.36&&z<8.36;
    const x=displaced?roadWidth-.39:roadWidth+.51;
    person.position.copy(address(type,i<8?-x:x,displaced?.06:.18,z));
    person.rotation.y=turn(type)+(Math.cos(phase)<0?pi:0);
    person.position.y+=.052*Math.abs(Math.sin(time*5+i));
  });
  // Alternating platoons leave a clear interval at the centre of the junction.
  traffic.forEach((vehicle,i)=>{
    const lane=i%4;
    const phase=(time*2.4+Math.floor(i/4)*16+(lane%2)*8)%64;
    vehicle.position.copy(address(lane,roadWidth*.45,.077,32-phase));
    vehicle.rotation.y=turn(lane);
  });
}
function homeView(){
  angle=.54;
  focus.set(0,0,0);
  zoom=1;
  position();
}
const surface=$('#city');
let drag=null;
surface.onpointerdown=e=>{
  drag={x:e.clientX,y:e.clientY,d:0};
  surface.setPointerCapture(e.pointerId);
};
surface.onpointermove=e=>{
  if(!drag)return;
  const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
  drag={x:e.clientX,y:e.clientY,d:drag.d+Math.hypot(dx,dy)};
  if(drag.d>=4)pan(dx,dy*1.5);
};
surface.onpointercancel=()=>drag=null;
surface.onpointerup=e=>{
  const tap=drag&&drag.d<6;
  drag=null;
  if(!tap)return;
  const ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera);
  const hit=ray.intersectObjects(crowd,true)[0];
  if(hit){
    const i=crowd.indexOf(hit.object.parent);
    if(i>=0)return openWork(i%4);
  }
  const point=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V());
  if(point&&min(Math.abs(point.x),Math.abs(point.z))<roadWidth+1.3){
    openWork(Math.abs(point.x)>Math.abs(point.z)?(point.x>0?1:3):(point.z>0?0:2));
  }
};
surface.onwheel=e=>{
  e.preventDefault();
  dolly(Math.exp(-e.deltaY*.0013));
};
