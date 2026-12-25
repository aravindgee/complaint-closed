const streetPalettes=[
  // Anbu Nagar — sandy lanes and red oxide edging
  {main:0x535962,side:0x6b6865,ground:0xdabe8d,path:0xe9c693,trim:0xba6c50,kerb:[cream,0x41434a],line:cream},
  // Bazaar Road — terracotta paving and marigold borders
  {main:0x564953,side:0x705c60,ground:0xdba77c,path:0xd88469,trim:0xffca63,kerb:[0xffefd1,0x833b38],line:0xffca63},
  // Eri Colony — sage verges and pale stone along the water
  {main:0x465d5c,side:0x607371,ground:0xb1be85,path:0xd9d7ab,trim:0x609e83,kerb:[white,0x256464],line:cream},
  // Tech Corridor — blue granite and a turquoise paving strip
  {main:0x35465f,side:0x4c6179,ground:0xa2b8b9,path:0xc7d4db,trim:0x35aaa9,kerb:[white,0x203550],line:white},
  // Harbour Street — worn concrete and black-and-yellow quay kerbs
  {main:0x48494a,side:0x646361,ground:0xae9f8d,path:0xb9afa1,trim:0x81786e,kerb:[amber,0x292c30],line:0xffc54a}
];
function streetWidth(coord){
  return coord===0?roadWidth:plans[neighbourhoodId].side;
}
function jobPlacement(index){
  const [col,row,dir]=fileLocation(state.site,index);
  const layout=plans[state.site];
  const x=layout.x[col],z=layout.z[row];
  const w=streetWidth(dir%2?z:x);
  const cross=streetWidth(dir%2?x:z);
  return {x,z,w,dir,cross};
}
function fileAnchor(i){
  const {x,z,w,dir,cross}=jobPlacement(i);
  const along=[5.35,5.6,3.25,5.3][i]??cross+2.5;
  const across=[-.57,-w-.41,0,-w+.4][i]??([7,10].includes(i)?0:-w-.39);
  return address(dir,across,.36,along).add(V(x,0,z));
}
function markerPoint(i){
  return streetPoint(fileAnchor(i));
}
function roadNetwork(id,slab){
  const layout=plans[id];
  const colours=streetPalettes[id];
  const trimOffset=1.06,trimWidth=.17;
  for(let axis=0;axis<2;axis++){
    // Let one strip fill the corner and end the other flush against it.
    const inset=trimOffset+(axis?1:-1)*trimWidth/2;
    const roads=axis?layout.z:layout.x;
    const junctions=axis?layout.x:layout.z;
    const toQuay=id===4&&axis===1;
    const limit=toQuay?layout.x[2]+layout.side:50;
    for(const coord of roads){
      const width=streetWidth(coord);
      const road=group(earth,axis?0:coord,0,axis?coord:0,axis*pi/2);
      // Keep the main road surface continuous through side-street junctions.
      const main=coord===0;
      slab(road,main?colours.main:colours.side,0,(main?0:-.004)-axis*.002,(limit-50)/2,width*2,.1,limit+50);
      let start=-50;
      for(const crossing of toQuay?junctions:[...junctions,50]){
        const end=crossing-streetWidth(crossing);
        const mid=(start+end)/2;
        const len=end-start;
        for(let j=start+1;j<end-.55;j+=1.56)slab(road,colours.line,0,.059,j,.07,.01,.75);
        for(const sign of [-1,1]){
          slab(road,white,sign*(width-.15),.058,mid,.05,.01,len);
          slab(road,colours.path,sign*(width+.62),.082,mid,1.24,.18,len);
          slab(road,colours.trim,sign*(width+trimOffset),.174,mid,trimWidth,.008,len-2*inset);
          const steps=Math.floor(len);
          for(let j=0;j<steps;j++){
            const z=start+len*(j+.5)/steps;
            slab(road,colours.kerb[j%2],sign*(width+.09),.132,z,.18,.15,len/steps);
          }
        }
        start=crossing+streetWidth(crossing);
      }
    }
  }
  for(const x of layout.x)for(const z of layout.z){
    const w=streetWidth(x),d=streetWidth(z);
    const pole=streetPoint(V(x+w+.96,0,z+d+1));
    lamp(earth,pole.x,pole.z);
    if(x===0&&z===0)continue;
    for(let i=-3;i<=3;i++)slab(earth,white,x+i*w*.236,.069,z+d+.51,.16,.012,.68);
  }
}
function secondaryIssue(g,i,job,w,offset){
  const fixed=job.life>0;
  const lasting=fixed&&job.lasting;
  const kerbside=-w-.57;
  const spot=group(g,0,0,offset);
  if(i===4){
    if(fixed){
      lamp(spot,kerbside,0);
      box(spot,lantern,kerbside+.58,2.745,0,.45,.058,.22);
      if(lasting)box(spot,blue,kerbside,3.1,0,.73,.06,.55);
    }else{
      tube(spot,slate,kerbside,1.32,0,.066,2.48);
      box(spot,ink,kerbside+.18,2.34,0,.63,.18,.23).rotation.z=-.76;
    }
  }else if(i===5||i===8){
    if(!fixed)for(let n=0;n<11;n++){
      const x=kerbside+Math.sin(n*5)*.3;
      const z=n*.225-1;
      if(i===5)piece(spot,ball,[green,ink,cream][n%3],x,.45,z,.29,.36,.32);
      else box(spot,n%2?clay:iron,x,.34+n%3*.105,z,.49,.28,.36).rotation.y=n;
    }
    if(lasting)for(const side of [-1,1]){
      box(spot,i===5?green:amber,-w-1,.52,.52*side,.42,.72,.97);
      box(spot,slate,-w-1,.91,.52*side,.46,.1,.99);
    }
  }else if(i===6){
    tube(spot,slate,kerbside,1.06,1.51,.046,2);
    box(spot,blue,kerbside,1.85,1.51,.09,.52,.6);
    if(fixed){
      for(const side of [-1,1])tube(spot,slate,-w-1,.97,side*1.15,.064,1.64);
      box(spot,lasting?green:amber,kerbside,1.85,0,1.43,.13,2.83);
      if(lasting)box(spot,wood,-w-.95,.56,0,.45,.18,2.31);
    }
  }else if(i===7){
    tube(spot,iron,-.57,.074,0,.56,.044);
    tube(spot,fixed?slate:0x181721,-.57,.101,0,.467,.019);
    if(fixed)for(let n=-2;n<=2;n++)box(spot,iron,-.57,.116,n*.145,.65,.017,.036);
    else for(const z of [-.75,.75])tube(spot,0xe25624,-.54,.38,z,.19,.67,.18);
  }else if(i===9){
    if(fixed){
      box(spot,lasting?cream:wood,-w+.09,.18,0,.85,.069,1.46).rotation.z=-.25;
      for(let j=-2;j<=2;j++)box(spot,amber,-w-.71,.192,j*.251,.56,.035,.17);
    }else box(spot,slate,-w-.11,.267,0,.25,.28,1.53);
  }else if(i===10){
    if(fixed){
      if(lasting)box(spot,slate,0,.105,0,w*1.86,.121,1.36);
      for(let j=-2;j<=2;j++)box(spot,amber,0,lasting?.17:.078,j*.251,w*1.85,.023,.093);
    }else{
      tube(spot,iron,kerbside,.8,0,.05,1.55);
      box(spot,red,kerbside,1.51,0,.63,.63,.071).rotation.z=.785;
    }
  }else if(i===11){
    tube(spot,blue,kerbside,.62,0,.092,.91);
    box(spot,iron,kerbside+.17,1.05,0,.51,.15,.19);
    if(!fixed){
      tube(spot,cyan,kerbside+.4,.59,0,.064,.89);
      for(let j=0;j<4;j++)tube(spot,0x42b7d6,-w+.25,.097,j*.52-.7,.72,.023,1,9);
    }
  }
}

function residentScene(arm,type,w,cross){
  const story=stories[type],response=state.community.responses[state.site];
  const at=cross+3.45;
  if(response||story.help){
    const station=group(arm,w+1.04,0,at,-pi/2);
    for(const x of [-.68,.68])tube(station,wood,x,1.08,0,.042,1.86);
    nameboard(station,response==='fund'?story.fundedSign:story.sign,response?'#126654':'#2c648b',1.88,0).scale.set(1.87,.48,.05);
    if(type===3||type===5){
      for(const x of [-.38,.38]){
        box(station,x<0?green:amber,x,.56,0,.52,.76,.4);
        box(station,slate,x,.96,0,.55,.09,.45);
      }
    }
    if(response==='fund'){
      for(const x of [-.7,.7])tube(station,lantern,x,2.22,0,.114,.21);
    }
    return;
  }
  if(state.sites[state.site][type].life)return;
  const clutter=group(arm,w+.54,0,at);
  if(type===2||type===10)truck(clutter,0,0,cream,0,0).scale.setScalar(1.45);
  if(type===9){
    tube(clutter,clay,0,.51,0,.38,.68,1.18);
    piece(clutter,ball,leaf,0,1.01,0,.55,.51,.53);
  }
  if(type===1||type===8||type===5)for(let j=-1;j<=1;j++){
    if(type===1){
      tube(clutter,wood,0,.4,j*.64,.3,.47,1.13,8);
      for(let n=-1;n<=1;n++)piece(clutter,ball,[cream,red,amber][j+1],n*.18,.73,j*.64,.14,.21,.18);
    }else if(type===8){
      for(let n=0;n<4;n++)box(clutter,n%2?iron:clay,0,.25+n*.14,j*.57,.76,.14,.52);
    }else piece(clutter,ball,j===0?ink:green,0,.52,j*.59,.4,.48,.41);
  }
}
