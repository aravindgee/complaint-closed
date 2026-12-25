// Temporary campaign scenery lives with the complaint props, so changing
// months or visiting another district clears expired events.
function streetProp(x,z,heading=0){
  const point=V(x,0,z);
  const yaw=streetHeading(point,heading);
  streetPoint(point);
  return group(streets,point.x,0,point.z,yaw);
}
function loudspeaker(g,x,y,z){
  tube(g,cream,x,y,z,.085,.46,3.5,10).rotation.x=pi/2;
  tube(g,ink,x,y,z+.24,.22,.024,1,10).rotation.x=pi/2;
}
function streetPolitics(){
  const s=state,w=roadWidth;
  const has=kind=>streetEvent(s,kind);
  const electionSeason=s.month>=49&&s.month<term;
  const banner=s.sites[s.site][1].banner;
  if(banner||has('flags')||electionSeason){
    const count=banner?68:electionSeason?24:8;
    for(let i=0;i<count;i++){
      const road=i%3,side=i%2?1:-1;
      const x=plans[s.site].x[road];
      const z=(Math.floor(i/6)-5.5)*4.4;
      if(plans[s.site].z.some(v=>Math.abs(z-v)<streetWidth(v)+.3))continue;
      const pole=streetProp(x+side*(streetWidth(x)+1.04),z);
      tube(pole,wood,0,1.47,0,.042,2.8);
      box(pole,i%4<2?cyan:0xa681ce,.39,2.53,0,.8,.56,.06);
      box(pole,cream,.39,2.53,.04,.25,.26,.04);
    }
  }
  if(has('vip')){
    for(let i=0;i<16;i++){
      const stripe=streetProp(w-.17,3+i*.55);
      box(stripe,amber,0,.077,0,.23,.025,.55);
    }
  }
  if(has('credit')||s.sites[s.site][2].sign){
    const board=streetProp(s.sites[s.site][2].sign?0:w+.48,-3.4);
    for(const x of [-1.27,1.27])tube(board,wood,x,1,0,.054,2);
    nameboard(board,'THANK CHANDRAN','#594398',1.9,0);
    nameboard(board,'NO, THANK ME','#126c71',2.58,0);
  }
  if(has('rally')||has('ribbon')){
    const stage=streetProp(-w-.16,7.7,pi/2);
    box(stage,clay,0,.24,0,3.8,.28,1.89);
    for(const x of [-1.74,1.74])for(const z of [-.8,.8])tube(stage,iron,x,1.6,z,.058,2.84);
    for(let i=-4;i<=4;i++)box(stage,i%2?cream:0xa681ce,i*.46,3.04,0,.46,.21,2.25);
    for(const x of [-1,0,1]){
      box(stage,white,x,.62,0,.61,.57,.65);
      box(stage,white,x,1.19,-.27,.61,.7,.11);
    }
    if(has('rally')){
      for(const x of [-1,1])loudspeaker(stage,x,3.49,0);
      nameboard(stage,'WARD MEETING','#594398',2.46,.8);
    }else box(stage,red,0,1.27,.84,3.6,.17,.06);
  }
  if(has('protest')){
    for(let i=0;i<5;i++){
      const g=streetProp(w+.64,4+i*.83);
      box(g,[clay,green,amber][i%3],0,.69,0,.42,.92,.36);
      piece(g,ball,0xb77654,0,1.39,0,.28,.29,.25);
      tube(g,wood,.28,1.54,0,.036,1.48);
      box(g,cream,.28,2.2,0,1,.78,.07);
      box(g,red,.28,2.27,.05,.13,.37,.04);
      box(g,red,.28,2,.05,.13,.1,.04);
    }
  }
  if(has('tv')){
    const van=truck(streetProp(-6,w+.61,pi/2),0,0,white,0,1);
    van.scale.setScalar(2.4);
    tube(van,slate,0,1,.21,.037,.43);
    tube(van,iron,0,1.3,.21,.065,.26,5,12).rotation.z=.62;
    box(van,red,0,.56,0,.67,.16,.9);
    nameboard(van,'LIVE','#ab3437',.75,.53).scale.set(.63,.17,.03);
  }
  for(const car of traffic)if(car.userData.campaign){
    car.userData.campaign.visible=electionSeason;
  }
}
