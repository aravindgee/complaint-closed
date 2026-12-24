// Each neighbourhood has one purpose-built landmark in a standard building lot.
const landmarks=[school,flowerHall,pumpHouse,techPark,fishAuction];

function tiledRoof(g,y,colour){
  for(const side of [-1,1]){
    const roof=group(g,0,y,side*.96);
    roof.rotation.x=side*.38;
    box(roof,colour,0,0,0,4.36,.17,2.14);
    for(let n=-7;n<=7;n++)box(roof,colour,n*.29,.096,0,.07,.065,2.14);
  }
  box(g,colour,0,y+.43,0,4.43,.19,.24);
}
function school(g){
  box(g,0xffd477,0,1.66,-.28,3.94,3.32,3.14);
  for(const y of [.88,2.46]){
    for(const x of [-1.36,-.68,0,.68,1.36])box(g,glass,x,y,1.3,.49,.97,.06);
    for(const side of [-1,1])for(const z of [-1.25,-.32,.61])
      box(g,glass,side*1.98,y,z,.06,.93,.61);
  }
  for(const y of [.09,1.64,3.25])box(g,cream,0,y,0,4.17,.17,4.04);
  for(const x of [-1.84,-.92,.92,1.84])box(g,white,x,1.7,1.86,.15,3.28,.15);
  tiledRoof(g,3.65,0xc34f34);
  // A small open belfry above the two verandas.
  for(const x of [-.48,.48])for(const z of [-.45,.45])box(g,cream,x,4.53,z,.14,1.41,.14);
  tube(g,amber,0,4.67,0,.37,.49,.55);
  tube(g,wood,0,4.39,0,.09,.17);
  tube(g,0x983f32,0,5.47,0,1.1,.65,.04,4).rotation.y=pi/4;
  nameboard(g,'ANBU SCHOOL','#146650',1.68,2.07);
}
function flowerHall(g){
  const rose=0xb44656;
  box(g,rose,0,1.02,0,3.99,2.04,3.35);
  box(g,cream,0,2.1,0,4.24,.24,3.78);
  box(g,0xffbd71,0,3.43,0,1.81,2.55,1.81);
  for(let n=0;n<4;n++){
    const wall=group(g,0,0,0,n*pi/2);
    tube(wall,rose,0,3.69,.91,.72,.09,1,16).rotation.x=pi/2;
    tube(wall,white,0,3.69,.98,.59,.08,1,16).rotation.x=pi/2;
    post(wall,ink,[0,3.69,1.04],[.34,3.99,1.04],.053);
    post(wall,ink,[0,3.69,1.04],[-.24,3.86,1.04],.063);
  }
  box(g,cream,0,4.75,0,2.1,.22,2.1);
  tube(g,0x158881,0,5.21,0,1.43,.81,.35,4).rotation.y=pi/4;
  tube(g,amber,0,5.88,0,.19,.62,.05);
  for(let i=-4;i<=4;i++){
    box(g,i%2?amber:cream,i*.45,1.47,1.94,.45,.13,.84).rotation.x=.33;
    for(let j=0;j<3;j++)piece(g,ball,[amber,white,0xea4777][(i+4)%3],i*.45,.81+j*.097,1.86,.25,.2,.25);
  }
  box(g,wood,0,.35,1.91,4.05,.71,.74);
  nameboard(g,'FLOWER MARKET','#a22f50',2.03,1.93);
}
function pumpHouse(g){
  box(g,0xecba6b,0,.82,0,3.35,1.64,2.96);
  box(g,slate,0,.81,1.49,1.23,1.61,.06);
  box(g,cream,0,1.69,0,3.61,.21,3.22);
  for(const x of [-1,1])for(const z of [-1,1])box(g,cream,x,3.16,z,.26,3,.26);
  for(const y of [2.94,4.36])box(g,cream,0,y,0,2.38,.18,2.38);
  tube(g,0x25798c,0,4.69,0,1.33,.61,1.41,16);
  tube(g,0x5dbfc2,0,5.6,0,1.88,1.25,1,16);
  for(const y of [5,6.24])tube(g,white,0,y,0,1.98,.16,1,16);
  tube(g,0x296888,0,6.48,0,1.88,.35,.39,16);
  tube(g,blue,1.32,2.5,.56,.13,5);
  nameboard(g,'ERI WATER WORKS','#126979',5.62,1.91);
}
function techPark(g){
  tube(g,0x18608c,0,2.55,0,1.91,5.1,1,16);
  for(let j=0;j<=5;j++)tube(g,white,0,.1+j,0,2.06,.15,1,16);
  for(let n=0;n<8;n++)box(g,0x76d5dd,1.9*Math.sin(n*pi/4),2.55,1.9*Math.cos(n*pi/4),.12,5.1,.12);
  const pad=group(g,0,5.22,0);
  tube(pad,0x206c70,0,0,0,1.74,.12,1,24);
  tube(pad,cream,0,.08,0,1.45,.05,1,24);
  tube(pad,0x206c70,0,.12,0,1.33,.05,1,24);
  for(const x of [-.55,.55])box(pad,white,x,.16,0,.27,.04,1.65);
  box(pad,white,0,.16,0,1.03,.04,.26);
  nameboard(g,'TECH PARK','#114268',1.57,2.06);
}
function fishAuction(g){
  box(g,0x19798d,0,1.44,-.23,3.94,2.88,3.31);
  for(const x of [-1.34,0,1.34]){
    box(g,ink,x,1.11,1.43,1.1,2.22,.08);
    box(g,cream,x,.31,1.83,1,.62,.69);
    for(let j=-1;j<=1;j++)piece(g,ball,iron,x+j*.29,.68,1.83,.13,.11,.31);
  }
  tiledRoof(g,3.19,0x306ba8);
  nameboard(g,'FISH AUCTION','#0d526c',2.32,1.95);
}

function fishingBoat(x,z,paint,angle){
  const hull=group(earth,x,-.06,z,angle);
  tube(hull,paint,0,.32,0,1,.72,1.26,10).scale.z=2.54;
  tube(hull,white,0,.69,0,1.28,.12,1,10).scale.z=3.2;
  tube(hull,wood,0,.77,0,1.08,.08,1,10).scale.z=2.89;
  box(hull,cream,0,1.24,.96,1.52,1.07,1.82);
  box(hull,glass,0,1.5,.96,1.55,.42,1.86);
  box(hull,paint,0,1.84,.96,1.84,.19,2.06);
  post(hull,wood,[0,.8,-.43],[0,3.43,-.43],.065);
  post(hull,cream,[0,.8,-2.64],[0,3.34,-.43],.032);
  box(hull,paint,0,3.17,-.04,.04,.47,.79);
  for(const side of [-1,1])for(const dz of [-.85,.85])
    tube(hull,ink,side*1.17,.5,dz,.28,.15,1,8).rotation.z=pi/2;
}
function cargoShip(x,z){
  const ship=group(earth,x,0,z);
  tube(ship,0xad3f2e,0,.35,0,2.21,.92,1.1,12).scale.z=8.1;
  tube(ship,ink,0,1.04,0,2.43,.91,1.04,12).scale.z=8.94;
  tube(ship,cream,0,1.53,0,2.55,.13,1,12).scale.z=9.33;
  box(ship,white,0,2.78,5.24,3.36,2.39,2.93);
  box(ship,glass,0,3.71,5.24,3.51,.66,3.09);
  box(ship,white,0,4.1,5.24,3.83,.21,3.41);
  tube(ship,red,0,4.73,5.67,.58,1.18);
  tube(ship,slate,0,5.4,5.67,.59,.33);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=0;k<(j<0?1:2);k++){
    const c=[0xd45e39,0x2b92b5,amber,0x168577][(i+2*j+3+k)%4];
    box(ship,c,i*1.38,2.16+1.12*k,j*3.12-1.18,1.29,1.09,3.03);
  }
}
function buildHarbour(plan,ground){
  // The coastal road is straight. Everything east of it is quay or open sea.
  const coast=plan.x[2]+plan.side+1.24;
  const edge=coast+2.25;
  box(earth,ground,edge-80,-.18,0,160,.34,260);
  box(earth,0x268ba8,edge+80,-.15,0,160,.14,260);
  for(const [offset,width,colour] of [[1.7,3.4,0x54bcc0],[5.4,4,0x36a7b9],[11.4,8,0x2b99b2]])
    box(earth,colour,edge+offset,-.074,0,width,.03,260);
  // Use a fixed pattern so the water doesn't affect the street simulation seed.
  for(let j=0;j<520;j++){
    const x=edge+.9+(j*17.47)%56;
    const z=((j*7.19+j*j*.47)%120)-60;
    box(earth,j%4?0x67c6d2:0xb5e9e3,x,-.03,z,.58+(j%6)*.24,.018,.096);
  }
  box(earth,0xc6bba3,edge-1.125,.067,0,2.25,.31,260);
  box(earth,cream,edge-.18,.23,0,.36,.17,260);
  for(let j=-20;j<=20;j++){
    tube(earth,ink,edge-.52,.44,j*3,.18,.44);
    tube(earth,amber,edge-.52,.69,j*3,.26,.12);
  }
  for(const z of [-23,-8]){
    box(earth,iron,edge+.55,.08,z,4.82,.46,6.8);
    freightCrane(earth,edge+.22,z);
  }
  cargoShip(edge+5.9,-11.6);
  for(const z of [3,15,27]){
    box(earth,0xa88f73,edge+4.25,.09,z,8.52,.41,1.5);
    for(const x of [1,4,7,8.34])for(const side of [-1,1])
      tube(earth,wood,edge+x,.24,z+side*.68,.13,.93);
    fishingBoat(edge+3.61,z+2.45,z===15?blue:clay,pi/2);
    fishingBoat(edge+4.3,z-2.58,z===3?amber:green,-pi/2);
  }
  const beacon=group(earth,edge+8.1,0,15);
  tube(beacon,slate,0,.38,0,1.27,.88);
  for(let j=0;j<5;j++)tube(beacon,j%2?white:red,0,1.38+j*1.12,0,1.07-j*.09,1.12,.91,12);
  tube(beacon,ink,0,6.47,0,.98,.19);
  tube(beacon,lantern,0,7.06,0,.58,1.06);
  tube(beacon,red,0,7.89,0,.92,.68,.05);
  for(const z of [-27,-12,6,25])fishingBoat(edge+17,z,white,z*.27);
}
