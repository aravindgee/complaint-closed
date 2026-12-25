let layer='normal',located=-1;
let folded=innerWidth<800;
let still=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{still=JSON.parse(localStorage.getItem('cc:still'))??still}catch{}
const layers={
  normal:['Normal','Three urgent local files. Zoom in for more.'],
  complaints:['Complaints','Open files and paper closures awaiting inspection.'],
  infrastructure:['Infrastructure','Service icons show repair points. Orange means the service is down.'],
  safety:['Safety','Larger hotspots have a bigger impact on street safety.'],
  politics:['Political','Local vote share, approval, active events and obstructions.'],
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
  drawSurvey(jobs,local);
  const pins=[];
  function pin(i,action,label,kind,badge){
    pins.push('<button class="marker compact '+kind+'" data-file="'+i+'" data-action="'+action+'" aria-label="'+label+'" title="'+label+'"><span>'+label+'</span>'+badge+'</button>');
  }
  if(layer==='neighbours')pin(local,'story',stories[local].title,'resident',storyBadge(local));
  if(layer==='politics')pins.push(pollDial());
  jobs.forEach((job,i)=>{
    let label=job.banner?'Party cutout':job.sign?'Credit dispute':issues[i][0];
    if(located!==i){
      if(layer==='normal'&&!urgent.includes(i)&&(!openIssue(job)||zoom<1.35))return;
      if((layer==='complaints'||layer==='safety')&&job.life)return;
      if(layer==='politics'&&!job.banner&&!job.sign)return;
      if(layer==='neighbours')return;
    }
    const kind=job.life?'done':job.closed?'closed':'alert';
    if(layer==='safety')label+=' · '+riskBand(state,i)+' risk';
    if(layer==='infrastructure'||layer==='complaints')label+=' · '+status(job);
    if(layer==='politics')return pin(i,'job'+i,label,'campaignPin','<i>'+symbol('M5 22V2m0 2c5-6 9 5 16 0v10c-7 5-11-6-16 0')+'</i>');
    pin(i,'job'+i,label,kind,layerBadge(job,i)||'<i>'+icon(kind)+'</i>');
  });
  $('#markers').innerHTML=pins.join('');
}
let lastDetail=false;
function updateMarker(){
  const detail=zoom>=1.35;
  if(detail!==lastDetail){lastDetail=detail;if(layer==='normal')drawPins()}
  projectSurvey();
  const hub=layer==='politics'?V(0,.15,0).project(camera):null;
  for(const el of document.querySelectorAll('.marker,.pollDial')){
    const p=el.dataset.file?markerPoint(+el.dataset.file).project(camera):hub;
    let x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2;
    if(hub&&el.dataset.file){
      // Keep obstruction flags beyond the vote ring at low zoom.
      const dx=(p.x-hub.x)*innerWidth/2,dy=(hub.y-p.y)*innerHeight/2;
      const gap=max(Math.abs(dx),Math.abs(dy));
      const extra=max(0,(innerWidth<=680?65:78)-gap);
      if(gap){x+=dx*extra/gap;y+=dy*extra/gap}
    }
    el.style.left=x+'px';
    el.style.top=y+'px';
    el.hidden=Math.abs(p.x)>1||Math.abs(p.y)>1;
  }
}
function focusLayer(){
  if(layer!=='neighbours'&&layer!=='politics')return;
  const centre=layer==='neighbours'?markerPoint(storyType(state)):V(0,0,0);
  const p=centre.clone().project(camera);
  if(Math.abs(p.x)>.48||Math.abs(p.y)>.35){
    focus.copy(centre);
    position();
  }
}
function chooseLayer(key){
  layer=key;
  located=-1;
  renderDesk();
  focusLayer();
  updateMarker();
}
function city(){
  const list=Object.entries(layers).map(([key,[title,detail]])=>'<button data-action="layer-'+key+'" aria-pressed="'+(layer===key)+'">'+icon(({normal:'map',politics:'vote',neighbours:'poll',complaints:'files',safety:'alert',infrastructure:'layers'})[key])+title+'</button>').join('');
  show('City · '+currentSite(),'Explore the ward',row('sites','Change neighbourhood','View all five areas',icon('right'))+
    '<h3>Map layers</h3><div class="layerGrid">'+list+'</div><p class="note">'+layers[layer][1]+'</p>'+
    '<div class="summary">Street safety '+safety(state,state.site)+'/100 · Infrastructure '+Math.round(streetScore(state,state.site))+'%</div>'+
    row('files','All local files','Check every repair and complaint',icon('right'))+
    row('motion','Reduced motion','Pause moving traffic and pedestrians',still?'On':'Off')+
    row('help','Guide and settings','Controls, tutorial and new term',icon('right')));
}
function plotNotes(){
  const notes=state.politics.events.filter(e=>e.site===state.site).map(e=>'<p>'+effects[e.kind]+' · until '+dateLabel(e.end)+'</p>');
  const race=election(state).rows[state.site];
  const issuesHere=state.sites[state.site].map((job,i)=>job.banner||job.sign?row('job'+i,job.banner?'Party cutout':'Credit dispute',streetName(state.site,i),icon('right')):'').join('');
  show('Map · '+currentSite(),'Political activity',
    '<div class="summary">Approval '+race.approval+'% · Turnout '+race.turnout+'%<br>You '+race.share+'% · Opposition '+(100-race.share)+'%</div>'+
    (notes.join('')||'<p>No active political events here.</p>')+issuesHere+
    row('election','Local races','Compare all five neighbourhoods',icon('right'))+main('politics','Political contacts'));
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
