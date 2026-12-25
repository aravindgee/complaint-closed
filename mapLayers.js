// Survey geometry is drawn in the town's ground plane. Only the projection
// matrix changes when the camera moves, including on curved and diagonal roads.
const serviceSymbols=[
  'M8 3L4 21M16 3l4 18M12 4v3m0 4v3m0 4v3',
  'M13 5a2 2 0 1 0 0-4 2 2 0 1 0 0 4M5 13l2-4 5-2 3 5 4 1M12 7l-2 7-5 7m5-7 5 2 2 6',
  'M3 5h18M3 19h18M6 9v6m4-6v6m4-6v6m4-6v6',
  'M3 5h18v10H3zM7 6v8m5-8v8m5-8v8M3 19q3-2 6 0t6 0 6 0',
  'M5 21h10m-6 0V8a5 5 0 0 1 10 0M15 8h8m-4 3v2',
  'M4 6h16M9 5V3h6v2M6 7l1 14h10l1-14M10 10v7m4-7v7',
  'M4 18V6q0-3 3-3h10q3 0 3 3v12zM4 12h16M7 15h1m8 0h1M7 18v3m10-3v3',
  'M2 12a10 7 0 1 0 20 0 10 7 0 1 0-20 0M7 11h10M8 14h8',
  'M2 19l6-9 5 9zM11 11l4-7 7 15h-6',
  'M3 20h18V7ZM5 13l6-4m-3-1 3 1-1 3',
  'M3 17a10 10 0 0 1 18 0M12 17l5-9M8 20h8',
  'M12 2Q4 12 5 15a7 7 0 0 0 14 0Q20 12 12 2ZM9 15q0 2 2 3'
];
const symbol=d=>svg('<path d="'+d+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',24);
function riskBand(s,i){
  const n=safetyWeights(s,s.site)[i]*(i<4 ? .55 : .45);
  return n>=8?'high':n>=4?'medium':'low';
}
const condition=j=>!j.life?'out':j.life<=5?'worn':'sound';
function groundPath(points){
  return points.map(([x,z],i)=>{
    const p=streetPoint(V(x,0,z));
    return (i?'L':'M')+p.x.toFixed(2)+' '+p.z.toFixed(2);
  }).join('');
}
function traces(){
  const layout=plans[state.site];
  let paths='',nodes='';
  for(const axis of ['x','z']){
    const alongX=axis==='z';
    const limit=state.site===4&&alongX?layout.x[2]:50;
    for(const coord of layout[axis]){
      const points=[];
      for(let i=-50;i<=limit;i++)points.push(alongX?[i,coord]:[coord,i]);
      paths+='<path d="'+groundPath(points)+'"/>';
    }
  }
  for(const x of layout.x)for(const z of layout.z){
    const p=streetPoint(V(x,0,z));
    nodes+='<circle cx="'+p.x+'" cy="'+p.z+'" r=".36"/>';
  }
  return '<g class="routes">'+paths+'</g><g class="centreLine">'+paths+'</g><g class="nodes">'+nodes+'</g>';
}
function infrastructureMark(i,job){
  const {x,z,dir,cross}=jobPlacement(i);
  const points=[];
  for(let offset=cross+.3;offset<cross+5;offset+=.4){
    const p=address(dir,0,0,offset);
    points.push([x+p.x,z+p.z]);
  }
  return '<path class="segment '+condition(job)+'" d="'+groundPath(points)+'"/>';
}
function disc(i,r,cls){
  const p=markerPoint(i);
  return '<circle class="'+cls+'" cx="'+p.x+'" cy="'+p.z+'" r="'+r+'"/>';
}
function drawSurvey(jobs,local){
  const overlay=$('#survey'),key=$('#mapKey'),site=state.site;
  document.body.dataset.layer=layer;
  key.hidden=layer==='normal';
  overlay.replaceChildren();
  if(key.hidden)return;
  const dot=(kind,text)=>'<span><i class="'+kind+'"></i>'+text+'</span>';
  function legend(action,stat,detail){
    key.dataset.action=action;
    key.innerHTML='<strong>'+stat+' '+icon('right')+'</strong><div>'+detail+'</div>';
  }
  let ink='';
  if(layer==='infrastructure'){
    ink=traces()+jobs.map((job,i)=>infrastructureMark(i,job)).join('');
    legend('files',jobs.filter(j=>j.life).length+' / 12 working · Repair points',
      dot('out','Down')+dot('worn','1–5')+dot('sound','6+'));
  }else if(layer==='safety'){
    ink='<defs>'+['high','medium','low'].map(band=>'<radialGradient class="'+band+'" id="hot-'+band+'"><stop stop-color="currentColor" stop-opacity=".95"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>').join('')+'</defs>';
    jobs.forEach((job,i)=>{
      if(job.life)return;
      const band=riskBand(state,i);
      ink+=disc(i,{high:6,medium:4.2,low:3}[band],'heat '+band)+disc(i,1.8,'perimeter '+band);
    });
    legend('files','Street safety '+safety(state,site)+'/100',dot('high','High risk')+dot('medium','Medium')+dot('low','Low'));
  }else if(layer==='politics'){
    ink=traces();
    const race=election(state).rows[site];
    const activity=state.politics.events.filter(e=>e.site===site).map(e=>effects[e.kind]);
    if(jobs[1].banner)activity.push('Party cutout');
    if(jobs[2].sign)activity.push('Credit dispute');
    legend('politicalMap','Approval '+race.approval+'% · Turnout '+race.turnout+'%',
      dot('ours','You '+race.share+'%')+dot('theirs','Rivals '+(100-race.share)+'%'));
    if(activity.length)key.innerHTML+='<span class="activity">'+icon('vote')+activity.join(' · ')+'</span>';
  }else if(layer==='complaints'){
    const priority=districts[site][3];
    jobs.forEach((job,i)=>{
      if(!job.life)ink+=disc(i,i===priority?2.35:1.4,'caseRing '+(job.closed?'review':i===priority?'priority':'unresolved'));
    });
    legend('files',jobs.filter(openIssue).length+' open · '+jobs.filter(j=>j.closed).length+' under review',
      dot('priority','Priority')+dot('unresolved','Open')+dot('review','Review'));
  }else if(layer==='neighbours'){
    ink=disc(local,4.5,'voiceArea')+disc(local,3.5,'voiceRing');
    const action=state.community.responses[site];
    legend('story',streetName(site,local),action?'Response agreed':stories[local].help?'Neighbours helping':'Obstruction reported');
  }
  overlay.innerHTML='<g id="ground">'+ink+'</g>';
}
function projectSurvey(){
  const ground=$('#ground');
  if(!ground)return;
  const project=(x,z)=>{
    const p=V(x,.15,z).project(camera);
    return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];
  };
  const [x,y]=project(0,0),[u,v]=project(1,0),[a,b]=project(0,1);
  ground.setAttribute('transform','matrix('+[u-x,v-y,a-x,b-y,x,y].join(' ')+')');
}
function pollDial(){
  const race=election(state).rows[state.site],share=race.share;
  const ring=svg('<circle cx="50" cy="50" r="45" fill="#282044" stroke="#ffbc5c" stroke-width="7"/>'+
    '<circle cx="50" cy="50" r="45" fill="none" stroke="#5df1cf" stroke-width="7" pathLength="100" stroke-dasharray="'+share+' 100" transform="rotate(-90 50 50)"/>',100);
  return '<button class="pollDial" data-action="election" aria-label="'+currentSite()+' · '+share+'% vote share · View local races">'+ring+'<strong>'+share+'%</strong><small>'+(state.month===term?'Vote share':'Projected')+'</small></button>';
}
function layerBadge(job,i){
  if(layer==='infrastructure')return '<i class="service '+condition(job)+'">'+symbol(serviceSymbols[i])+'<b>'+job.life+'</b></i>';
  if(layer==='safety')return '<i class="hazard '+riskBand(state,i)+'">'+svg('<path d="M22 6Q24 2 26 6L46 40Q48 44 43 44H5Q0 44 2 40Z" fill="currentColor" stroke="#222636" stroke-width="3"/><path d="M24 17v11m0 8v.1" stroke="#222636" stroke-width="5" stroke-linecap="round"/>')+'</i>';
  if(layer==='complaints'){
    const priority=i===districts[state.site][3];
    return '<i class="case '+(job.closed?'review':priority?'priority':'unresolved')+'">'+(job.closed?icon('closed'):priority?'★':symbol('M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h4'))+'</i>';
  }
}
function storyBadge(local){
  const [a,b]=localVoices(state.site,local);
  return '<div class="voicePin">'+portrait(a)+portrait(b)+'<strong>'+stories[local].title+'</strong></div>';
}
