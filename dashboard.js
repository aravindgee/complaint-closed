let layer='normal',located=-1;
let folded=innerWidth<800;
let still=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{still=JSON.parse(localStorage.getItem('cc:still'))??still}catch{}
const layers={
  normal:['Normal','Three urgent local files. Zoom in for more.'],
  complaints:['Complaints','Open files and paper closures awaiting inspection.'],
  infrastructure:['Infrastructure','Repair points remaining. Red pins need work.'],
  safety:['Safety','Open road, walking, transit and lighting hazards.'],
  politics:['Political','Local approval, active events and obstructions.'],
  neighbours:['Street voices','This quarter’s resident story.']
};
const safeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const signed=n=>(n>0?'+':'')+n;
function pending(){
  return state.decision?'Council vote':needsManifesto(state)?'Publish manifesto':'';
}
function tracker(){
  const s=state,required=pending(),done=s.month===term;
  const item=(action,text,used,sub)=>'<button data-action="'+action+'"><span class="tick '+(used?'checked':'')+'">'+(used?'✓':'')+'</span>'+text+'<small>'+(used?'Done':sub)+'</small></button>';
  const open=s.sites[s.site].filter(openIssue).length;
  const hasMeeting=s.community.lastMeeting===s.month;
  const label=done?'Election results':required||'This quarter';
  $('#tracker').innerHTML='<button data-action="fold" aria-expanded="'+!folded+'"><b>'+label+'</b><span>'+(folded?'＋':'−')+'</span></button>'+
    (folded?'':'<div class="tasks">'+(done?item('election','Final count',false,'View'):(
      (required?'<button class="required" data-action="next">Required now '+icon('right')+'</button>':'')+
      item('plan','Repair plan',false,Object.keys(s.plan.jobs).length+' queued')+item('politics','Political call',s.politics.call===s.month,'Optional')+
      item('voices','Ward meeting',hasMeeting,s.community.responses.every(Boolean)?'All set':'Optional')+
      '<button data-action="briefing" class="recap">Briefing · '+open+' open here '+icon('right')+'</button>'))+'</div>');
}
function renderDesk(){
  const s=state,result=election(s),last=s.month===term;
  const stats=[['cash','Budget','₹'+s.cash+'L','budget'],['poll','Approval',result.support+'%','stat-approval'],['vote',last?'Vote share':'Forecast',result.poll+'%','career']];
  $('#stats').innerHTML=stats.map(([key,label,value,page])=>'<button class="metric" data-action="'+page+'">'+icon(key)+'<span><small>'+label+'</small><b>'+value+'</b></span></button>').join('');
  const next=last?'Results':s.decision?'Vote now':needsManifesto(s)?'Manifesto':'Plan quarter';
  $('#calendar').innerHTML='<button class="date" data-action="briefing"><small>'+dateLabel(s.month)+'</small><b>'+(last?'Term ended':'Q'+(1+Math.floor(s.month/3))+' of 20')+'</b></button><button class="next" data-action="next">'+next+icon('right')+'</button>';
  $('#location').innerHTML=button('prev','left','Previous neighbourhood')+'<button data-action="sites">'+currentSite()+icon('down')+'</button>'+button('forward','right','Next neighbourhood');
  $('#layer').innerHTML=icon('layers')+layers[layer][0];
  document.querySelector('nav [data-action=inbox]').classList.toggle('attention',!!pending());
  tracker();
  drawPins();
}
function drawPins(){
  const jobs=state.sites[state.site],order=ranks(state,state.site);
  const urgent=order.filter(i=>openIssue(jobs[i])).slice(0,3);
  const local=storyType(state);
  const events=state.politics.events.filter(e=>e.site===state.site);
  const pins=[];
  function pin(i,action,label,kind,value=''){
    pins.push('<button class="marker compact '+kind+'" data-file="'+i+'" data-action="'+action+'" aria-label="'+label+'" title="'+label+'"><span>'+label+'</span><i>'+(value?'<b>'+value+'</b>':icon(kind==='done'?'done':kind==='closed'?'closed':'alert'))+'</i></button>');
  }
  if(layer==='neighbours')pin(local,'story',stories[local].title,'local','↔');
  if(layer==='politics'){
    const items=[...new Set(events.map(e=>effects[e.kind]))];
    pin(0,'election',currentSite()+' · Approval '+neighbourhood(state,state.site)+'%','local',neighbourhood(state,state.site)+'%');
    if(items.length)pin(3,'politicalMap',items.join(' · '),'closed',items.length);
  }
  jobs.forEach((job,i)=>{
    const label=job.banner?'Party cutout':job.sign?'Credit dispute':issues[i][0];
    const target=located===i;
    if(!target){
      if(layer==='normal'&&!urgent.includes(i)&&(!openIssue(job)||zoom<1.35))return;
      if(layer==='complaints'&&job.life)return;
      if(layer==='safety'&&(job.life||![0,1,2,3,4,6,7,8,9,10].includes(i)))return;
      if(layer==='politics'&&!job.banner&&!job.sign)return;
      if(layer==='neighbours')return;
    }
    const kind=job.life?'done':job.closed?'closed':'alert';
    pin(i,'job'+i,label+(layer==='infrastructure'?' · '+status(job):''),kind,layer==='infrastructure'&&job.life?job.life:'');
  });
  $('#markers').innerHTML=pins.join('');
}
let lastDetail=false;
function updateMarker(){
  const detail=zoom>=1.35;
  if(detail!==lastDetail){lastDetail=detail;if(layer==='normal')drawPins()}
  for(const el of document.querySelectorAll('.marker')){
    const p=markerPoint(+el.dataset.file).project(camera);
    el.style.left=(p.x+1)*50+'%';
    el.style.top=(1-p.y)*50+'%';
    el.hidden=Math.abs(p.x)>1||Math.abs(p.y)>1;
  }
}
function chooseLayer(key){
  layer=key;
  located=-1;
  renderDesk();
  updateMarker();
  const count=$('#markers').childElementCount;
  toast(count?layers[key][1]:'No matching issues in '+currentSite());
}
function city(){
  const list=Object.entries(layers).map(([key,[title,detail]])=>'<button data-action="layer-'+key+'" aria-pressed="'+(layer===key)+'">'+icon(key==='normal'?'map':key==='politics'?'vote':key==='neighbours'?'poll':'layers')+title+'</button>').join('');
  show('City · '+currentSite(),'Explore the ward',row('sites','Change neighbourhood','View all five areas',icon('right'))+
    '<h3>Map layers</h3><div class="layerGrid">'+list+'</div><p class="note">'+layers[layer][1]+'</p>'+
    '<div class="summary">Street safety '+safety(state,state.site)+'/100 · Infrastructure '+Math.round(streetScore(state,state.site))+'%</div>'+
    row('files','All local files','Check every repair and complaint',icon('right'))+
    row('motion','Reduced motion','Pause moving traffic and pedestrians',still?'On':'Off')+
    row('help','Guide and settings','Controls, tutorial and new term',icon('right')));
}
function plotNotes(){
  const notes=state.politics.events.filter(e=>e.site===state.site).map(e=>'<p>'+effects[e.kind]+' · until '+dateLabel(e.end)+'</p>');
  show('Map · '+currentSite(),'Political activity',notes.join('')+main('politics','Political contacts'));
}
function motionToggle(){
  still=!still;
  try{localStorage.setItem('cc:still',JSON.stringify(still))}catch{}
  city();
}
function taskEntry(){
  if(!pending())return '';
  const detail=state.decision?motionFor(state,state.decision.card)[0]:'Choose five promises to contest the election';
  return row('next',pending()+' · Required',detail,icon('right'));
}
function voices(){
  show('Inbox · Community','Street voices','<p>One free ward meeting each month. Responses last through the quarter.</p>'+
    districts.map(([name],site)=>row('listen-'+site,name,stories[storyType(state,site)].title,state.community.responses[site]?'Agreed':icon('right'))).join(''));
}
function inbox(){
  const site=state.site,jobs=state.sites[site];
  const indices=ranks(state,site).filter(i=>!jobs[i].life);
  const rows=indices.map(i=>row('job'+i,jobs[i].banner?'Party cutout':issues[i][0],
    streetName(site,i)+' · '+status(jobs[i]),districts[site][3]===i?'Priority':icon('right')));
  show(currentSite()+' · '+activeJobs(state)+' open across the ward','Inbox',
    taskEntry()+storyLink()+
    '<h3>Local priorities</h3>'+(rows.slice(0,3).join('')||'<p>No unresolved local files.</p>')+
    row('files','All local files','Repairs, inspections and complaints',icon('right'))+
    row('sites','Other neighbourhoods','Compare needs and switch areas',icon('right'))+
    '<h3>Ward business</h3>'+row('politics','Political requests',state.politics.call===state.month?'Call used this month':'One optional call',icon('right'))+
    row('voices','Community meetings','Hear all five neighbourhoods',icon('right'))+
    row('calendar','Notices and deadlines',nextNotice(),icon('right')));
}
