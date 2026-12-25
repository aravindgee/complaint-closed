const earth=group(scene);
const crowd=[], traffic=[], signs=new Map();
const leaf=0x389764;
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
    // Keep the texture cache small even with a whole market of unique signs.
    canvas.width=320;
    canvas.height=60;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=colour;
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#fff5d9';
    ctx.textAlign='center';
    ctx.font='900 40px sans-serif';
    ctx.fillText(text,canvas.width/2,44,canvas.width-14);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    signs.set(key,new T.MeshBasicMaterial({map}));
  }
  return box(g,signs.get(key),0,y,z,3.26,.62,.045);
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
    nameboard(home,...shop,1.78,levels>1?2.34:1.84);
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
function buildTown(id){
  if(neighbourhoodId===id)return;
  neighbourhoodId=id;
  roadWidth=widths[id];
  seed=415+id*837;
  earth.traverse(obj=>{
    if(obj.isInstancedMesh)obj.dispose();
    if(obj.userData.pavement)obj.geometry.dispose();
  });
  earth.clear();
  for(const object of [...crowd,...traffic])remove(object);
  crowd.length=traffic.length=0;
  if(id===4)buildHarbour(plans[id],streetPalettes[id].ground);
  else box(earth,streetPalettes[id].ground,0,-.18,0,115,.34,115);
  const surface=streetSurface();
  roadNetwork(id,surface.slab);
  buildBlocks(id,surface.slab);
  surface.finish();
  populateStreet(id);
  batch(earth);
}
function buildRoads(){
  if(streets)remove(streets);
  streets=group(scene);
  const w=roadWidth;
  const jobs=state.sites[state.site];
  for(let i=0;i<jobs.length;i++){
    const {x,z,dir,w:width,cross}=jobPlacement(i);
    const anchor=fileAnchor(i);
    const origin=V(x,0,z);
    const yaw=streetHeading(anchor,turn(dir));
    const local=anchor.sub(origin).applyAxisAngle(V(0,1,0),yaw-turn(dir));
    const position=markerPoint(i).sub(local);
    const arm=group(streets,position.x,0,position.z,yaw);
    if(i===storyType(state))residentScene(arm,i,width,cross);
    if(i>=4){
      secondaryIssue(arm,i,jobs[i],width,cross+2.5);
      continue;
    }
    const fixed=jobs[i].life>0;
    const lasting=fixed&&jobs[i].lasting;
    if(i===0&&lasting)box(arm,0x384451,0,.052,5.15,w*1.8,.011,4.45);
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
          box(sign,0x764790,0,.55,0,3.35,2.96,.07);
          piece(sign,ball,0xaf694e,0,1.13,.13,.61,.68,.19);
          piece(sign,ball,slate,0,1.58,.14,.69,.4,.22);
          for(const x of [-.23,.23])tube(sign,ink,x,1.13,.32,.14,.06,1,10).rotation.x=pi/2;
          nameboard(sign,'FLEX BABU PRESENTS','#584080',-.61,.06);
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
  streetPolitics();
  batch(streets);
}
function homeView(){
  const port=neighbourhoodId===4;
  angle=port ? .37 : .54;
  focus.set(port?9.5:0,0,neighbourhoodId===3?-3.2:0);
  zoom=port ? .8 : 1;
  position();
}
const surface=$('#city');
let drag=null;
surface.onpointerdown=e=>{
  if(lesson)return;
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
  if(!tap||lesson)return;
  const ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera);
  const hit=ray.intersectObjects(crowd,true)[0];
  if(hit){
    const i=crowd.indexOf(hit.object.parent);
    if(i>=0){
      const {file,person}=crowd[i].userData;
      return openWork(file,person);
    }
  }
  const point=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V());
  if(!point)return;
  let nearest=-1,distance=3;
  for(const pin of document.querySelectorAll('.marker:not([hidden])')){
    const i=Number(pin.dataset.file);
    const gap=markerPoint(i).distanceTo(point);
    if(gap<distance){
      nearest=pin;
      distance=gap;
    }
  }
  if(nearest!==-1)act(nearest.dataset.action);
};
surface.onwheel=e=>{
  e.preventDefault();
  if(!lesson)dolly(Math.exp(-e.deltaY*.0013));
};
