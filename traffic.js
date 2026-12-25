function twoWheeler(scooter){
  const bike=group(scene);
  const colour=pick([red,white,0x197db9,amber,0x76bfb2,ink]);
  for(const z of [-.39,.39]){
    tube(bike,ink,0,.183,z,.18,.104,1,10).rotation.z=pi/2;
    tube(bike,iron,0,.183,z,.09,.116,1,9).rotation.z=pi/2;
  }
  box(bike,colour,0,.345,.07,.29,.235,.69);
  box(bike,ink,0,.49,.193,.29,.092,.46);
  box(bike,colour,0,.48,-.352,.302,scooter?.38:.23,.18).rotation.x=-.18;
  box(bike,cream,0,.58,-.449,.147,.105,.044);
  box(bike,ink,0,.68,-.3,.49,.044,.06);
  const coat=pick([cream,red,green,blue,0x865794]);
  box(bike,coat,0,.7,.065,.32,.4,.24).rotation.x=-.2;
  for(const side of [-1,1]){
    post(bike,coat,[side*.143,.82,.025],[side*.197,.68,-.29],.059);
    box(bike,slate,side*.137,.432,-.054,.092,.29,.165);
  }
  tube(bike,ink,0,1.035,0,.186,.292,1,8);
  box(bike,glass,0,1.032,-.145,.262,.122,.062);
  if(!scooter)box(bike,colour,0,.719,.393,.4,.38,.38);
  return bike;
}
function populateStreet(id){
  const plan=plans[id];
  for(let axis=0;axis<2;axis++){
    const roads=axis?plan.z:plan.x;
    for(const road of roads)for(const dir of [-1,1]){
      // Traffic on the quay comes from the three approach roads.
      if(id===4&&axis===0&&road===plan.x[2])continue;
      const width=streetWidth(road);
      const dense=id===1||id===3;
      const sideTraffic=dense?5:id===2?2:3;
      const count=road===0?(dense?6:5):sideTraffic;
      for(let j=0;j<count;j++){
        const kind=(j+(dir>0?1:0)+axis)%5;
        let vehicle;
        if(kind<2)vehicle=twoWheeler(kind===0);
        else if(kind===4&&road===0&&dir===1)vehicle=bus();
        else if(kind===4&&id!==4)vehicle=rickshaw();
        else vehicle=truck(scene,0,0,pick([red,blue,cream,white,iron]),0,id===4&&kind===3);
        vehicle.scale.setScalar(kind<2?1.12:1.16);

        const side=dir*width*(kind<2?.63:.44);
        // Give perpendicular streams different slots at every crossing.
        const stagger=id===4&&axis&&road<0?4:0;
        const slot=Math.floor(j*6/count)*16+axis*8+stagger+rand()*1.7;
        vehicle.userData={axis,road,dir,side,slot};
        if(kind===4&&road===0&&dir===1&&axis===0){
          const roof=group(vehicle,0,1.41,0);
          loudspeaker(roof,0,.23,.75);
          const panel=group(roof,.03,.31,0,pi/2);
          nameboard(panel,'VOTE','#60457d',0,0).scale.set(1.36,.56,.09);
          vehicle.userData.campaign=roof;
        }
        traffic.push(vehicle);
      }
    }
  }
  for(const [i,job] of state.sites[id].entries()){
    const path=jobPlacement(i);
    const secondVoice=localVoices(id,i)[1];
    addWalker(path,i,job.person,-1);
    addWalker(path,i,secondVoice,1);
  }
}
function addWalker(path,file,person,side){
  const citizen=walker(person);
  citizen.scale.setScalar(1.16);
  citizen.userData={...path,file,person,side,speed:.21+rand()*.14,phase:rand()*2*pi};
  crowd.push(citizen);
}
// Map equally timed blocks to the different lengths of the local streets.
function travel(axis,distance){
  const sign=Math.sign(distance);
  const edge=Math.abs(axis[sign<0?0:2]);
  const d=Math.abs(distance);
  return sign*(d<16?d*edge/16:edge+d-16);
}
const quayBend=2.6;
function turnAtQuay(vehicle,quay,along){
  const {road,side,dir}=vehicle.userData;
  const sign=road>0?1:-1;
  const bend=quayBend;
  const radius=bend-sign*side;
  const distance=along-quay+bend;
  const angle=min(pi/2,distance/bend);
  const beyond=max(0,distance-bend*pi/2);
  vehicle.position.set(quay-bend+radius*Math.sin(angle),.077,
    road+sign*(bend-radius*Math.cos(angle)+beyond));
  vehicle.rotation.y=pi/2-sign*angle+(dir>0?pi:0);
}
function moveStreet(time){
  const plan=plans[state.site];
  const jobs=state.sites[state.site];
  const story=storyType(state);
  const clutter=!stories[story].help&&!state.community.responses[state.site]&&!jobs[story].life;
  for(const person of crowd){
    const {x,z,dir,w,cross,speed,phase,side,file}=person.userData;
    const t=time*speed+phase;
    const along=cross+3.55+2.1*Math.sin(t);
    const blocked=side<0?[1,5,8].includes(file)&&!jobs[file].life:clutter&&file===story;
    const detour=blocked?clamp(min(along-cross-1.45,7.4-along)*1.48,0,1):0;
    const lateral=side*(w+.54-detour*.9);
    person.position.copy(address(dir,lateral,.18-detour*.11,along));
    person.position.x+=x;
    person.position.z+=z;
    person.rotation.y=streetHeading(person.position,turn(dir))+(Math.cos(t)<0?pi:0);
    streetPoint(person.position);
    person.position.y+=.046*Math.abs(Math.sin(time*5+phase));
  }
  for(const vehicle of traffic){
    const {axis,road,dir,side,slot}=vehicle.userData;
    const offset=dir*((time*2.82+slot+48)%96-48);
    const along=travel(axis?plan.x:plan.z,offset);
    if(state.site===4&&axis&&along>plan.x[2]-quayBend){
      turnAtQuay(vehicle,plan.x[2],along);
      continue;
    }
    if(axis)vehicle.position.set(along,.077,road+side);
    else vehicle.position.set(road-side,.077,along);
    if(!axis&&road===0&&dir>0&&(streetEvent(state,'rally')||streetEvent(state,'ribbon'))){
      vehicle.position.x+=.77*clamp((4-Math.abs(along-7.7))/2,0,1);
    }
    vehicle.rotation.y=streetHeading(vehicle.position,axis*pi/2)+(dir>0?pi:0);
    streetPoint(vehicle.position);
  }
}
