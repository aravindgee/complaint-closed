const drawings={
  folder:'<path fill="#ffbf30" d="M2 9h17l5 6h21v27H2Z"/><path fill="#fff9dd" d="M9 6h29v29H9z"/><path fill="#ffc138" d="M2 18h44l-4 24H6Z"/><path stroke-width="5" d="m15 29 6 6 12-12"/>',
  cash:'<path fill="#47be8e" d="M3 8h42v31H3z"/><path fill="#b2e897" d="M8 12h32v22H8z"/><circle r="9" cx="24" cy="23" fill="#fff3b4"/><path d="M21 19h7m-7 3h7m-5-3q6 6-2 6l5 4"/>',
  poll:'<path fill="#f27c59" d="M24 42C-16 16 12-4 24 13 36-4 64 16 24 42Z"/><path d="M9 24h10l4-7 4 13 3-6h10" stroke="#fff6d8"/>',
  files:'<rect x="8" y="6" width="32" height="39" rx="4" fill="#ed914d"/><path fill="#fffbe0" d="M13 12h22v28H13z"/><rect x="17" y="3" width="14" height="10" rx="3" fill="#85cdd5"/><path d="M18 21h12m-12 6h12m-12 6h7"/>',
  map:'<path fill="#88d1aa" d="m3 12 14-5 14 5 14-5v31l-14 5-14-5-14 5z"/><path fill="#ffe5a2" d="M17 7v31l14 5V12z"/><path fill="#ef644b" d="M24 33Q4 13 17 6q7-5 14 0 13 7-7 27Z"/><circle cx="24" cy="14" r="4" fill="#fff6ca"/>',
  vote:'<path fill="#ffb94a" d="M5 23h38v21H5z"/><path fill="#ffdd7a" d="m5 23 5-8h28l5 8z"/><path fill="#fdf8df" d="m14 19 3-16 18 4-3 12z"/><path stroke="#188363" stroke-width="3" d="m20 12 3 3 7-6"/><path d="M12 20h24"/><path fill="#fff7dc" d="M18 29h12v9H18z"/>',
  news:'<path fill="#a0bbc2" d="M4 13h10v30H8q-4 0-4-5z"/><path fill="#fff9e8" d="M10 5h34v33q0 5-5 5H8q2 0 2-5z"/><path fill="#fa835d" d="M15 11h24v6H15z"/><path fill="#81c6d9" d="M15 23h11v11H15z"/><path d="M31 23h8m-8 6h8m-8 5h8M15 38h24"/>',
  help:'<circle cx="24" cy="24" r="20" fill="#83c7df"/><path stroke-width="5" d="M16 18c0-12 18-10 15 0-1 4-7 4-7 10m0 6v1"/>'
};
const lines={
  right:'m18 10 14 14-14 14',left:'m30 10-14 14 14 14',down:'m10 17 14 14 14-14',
  plus:'M24 8v32M8 24h32',minus:'M8 24h32',close:'M11 11l26 26M37 11 11 37',
  zoom:'M6 18V6h12m12 0h12v12M6 30v12h12m12 0h12V30',
  rotate:'M37 17a15 15 0 1 0 1 14m0-26v13H25',
  done:'M8 24l10 10L40 12',closed:'M24 10v15l10 6M6 24a18 18 0 1 0 36 0 18 18 0 1 0-36 0',
  alert:'M24 10v17m0 10v.5'
};
function icon(key){
  if(drawings[key])return svg('<g stroke="#173040" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="none">'+drawings[key]+'</g>');
  return svg('<path stroke="currentColor" stroke-width="'+(key==='alert'?8:4.3)+'" stroke-linecap="round" stroke-linejoin="round" d="'+lines[key]+'" fill="none"/>');
}
const storageKey='complaint-closed:term-2';
let saved=true,hasTerm=false;
function restore(){
  try{
    const data=JSON.parse(localStorage.getItem(storageKey));
    if(data){
      hasTerm=true;
      return loadTerm(data);
    }
  }catch{saved=false}
  return newTerm();
}
let state=restore();
const dialog=$('dialog');
const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dateLabel=m=>m>=term?'Counting day':monthNames[m%12]+' · Year '+(1+Math.floor(m/12));
const currentSite=()=>districts[state.site][0];
const button=(action,key,label)=>'<button data-action="'+action+'" aria-label="'+label+'" title="'+label+'">'+icon(key)+'</button>';
const row=(action,label,detail='',end='',disabled=false)=>'<button class="row" data-action="'+action+'" '+(disabled?'disabled':'')+'><span>'+label+'<span>'+detail+'</span></span><b>'+end+'</b></button>';
const main=(action,label)=>'<button class="main" data-action="'+action+'">'+label+'</button>';
const siteButton=()=>main('sites','View neighbourhoods');
function status(job){
  if(job.life)return (job.lasting?'Rebuilt':'Patched')+' · '+job.life+' points left';
  if(job.closed)return 'On paper · review in '+job.closed+' mo';
  if(job.banner)return 'Blocked by cutout';
  return job.repairs||job.reported?'Reopened':'Open';
}
function quote(job){
  const person=residents[job.person];
  if(job.life)return person[3];
  if(job.closed)return 'The file says closed. Shall I send you another photo?';
  if(job.banner)return 'Many happy returns. Can we have our footpath back now?';
  if(job.reported&&!job.repairs)return 'I’ve reopened it. I can still see it from here.';
  return job.repairs?person[4]:person[2];
}
function renderDesk(){
  const result=election(state);
  const stats=[['cash','Budget','₹'+state.cash+'L','budget'],['poll','Approval',result.support+'%','election'],['files','Open files',activeJobs(state),'sites']];
  $('#stats').innerHTML=stats.map(([key,label,value,page])=>'<button class="metric" data-action="'+page+'">'+icon(key)+'<span><small>'+label+'</small><b>'+value+'</b></span></button>').join('');
  const last=state.month===term;
  const title=last?'Results':state.decision?'Vote now':needsManifesto(state)?'Manifesto':'Next month';
  $('#calendar').innerHTML='<div><small>'+(last?'Election':dateLabel(state.month))+'</small><b>'+(last?result.poll+'%':state.busy?'Crew busy':'Crew ready')+'</b></div><button class="next" data-action="next">'+title+icon('right')+'</button>';
  $('#location').innerHTML=button('prev','left','Previous neighbourhood')+'<button data-action="sites">'+currentSite()+icon('down')+'</button>'+button('forward','right','Next neighbourhood');
  const jobs=state.sites[state.site];
  const priority=districts[state.site][3];
  const first=jobs.findIndex(openIssue);
  const type=openIssue(jobs[priority])||first<0?priority:first;
  const job=jobs[type];
  const voice=$('#quote');
  voice.dataset.action='job'+type;
  voice.innerHTML=portrait(job.person,job.life?1:-1)+'<span><small>'+residents[job.person][0]+' · '+residents[job.person][1]+'</small>“'+quote(job)+'”</span>';
  const local=storyType(state);
  if(!lesson&&state.month<term&&!job.banner&&!state.community.responses[state.site]){
    const speakers=localVoices(state.site,local).slice().sort((a,b)=>a-b);
    const speaker=state.month%2;
    const person=speakers[speaker];
    voice.dataset.action='story';
    voice.innerHTML=portrait(person)+'<span><small>'+residents[person][0]+' · Street voices</small>“'+stories[local].voices[speaker]+'”</span>';
  }
  $('#markers').innerHTML=jobs.map((job,i)=>{
    const kind=job.life?'done':job.closed?'closed':'alert';
    const label=job.banner?'Party cutout':issues[i][0];
    const labelShift=local===2&&i===2?' school-gate':'';
    return '<button class="marker '+kind+labelShift+'" data-action="job'+i+'" aria-label="'+label+' · '+status(job)+'"><span>'+label+'</span><i>'+icon(kind)+'</i></button>';
  }).join('');
}
function updateMarker(){
  const labels=[];
  document.querySelectorAll('.marker').forEach((element,i)=>{
    const p=markerPoint(i).project(camera);
    const distance=Math.hypot(p.x*innerWidth/innerHeight,p.y);
    const left=(p.x+1)*innerWidth/2;
    const top=(1-p.y)*innerHeight/2;
    const overlaps=labels.some(label=>Math.abs(left-label.left)<121&&Math.abs(top-label.top)<65);
    const compact=overlaps||distance>.59||(i>=4&&zoom<1.3);
    if(!compact)labels.push({left,top});
    element.classList.toggle('compact',compact);
    element.title=streetName(state.site,i)+' · '+issues[i][0];
    element.style.left=(p.x+1)*50+'%';
    element.style.top=(1-p.y)*50+'%';
  });
}
let noticeTimer;
function toast(message){
  const box=$('#notice');
  box.textContent=message;
  box.hidden=false;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>box.hidden=true,3200);
}
function render(reset=false){
  buildTown(state.site);
  buildRoads();
  renderDesk();
  if(reset)homeView();
  updateMarker();
  if(!hasTerm||practice)return;
  try{
    localStorage.setItem(storageKey,JSON.stringify(state));
    saved=true;
  }catch{saved=false}
  if(!saved)toast('Browser storage unavailable. This term lives in this tab.');
}
function show(section,title,content){
  $('#content').innerHTML='<button id="close" data-action="close" aria-label="Close">'+icon('close')+'</button><div class="eyebrow">'+section+'</div><h2 id="heading">'+title+'</h2>'+content;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function openWork(type,speaker){
  const report=state.sites[state.site][type];
  const job=speaker===undefined?report:{...report,person:speaker};
  const [label,topic,patch,rebuild,cheap,cost]=issues[type];
  const [name,role]=residents[job.person];
  let html='<div class="person">'+portrait(job.person,job.life?1:-1)+'<div><small>'+name+' · '+role+'</small><p>“'+quote(job)+'”</p></div></div>';
  if(!lesson){
    const other=localVoices(state.site,type).find(person=>person!==job.person);
    html+='<button class="other" data-action="voice-'+type+'-'+other+'">Hear '+residents[other][0]+' · '+residents[other][1]+' →</button>';
  }
  if(!lesson&&type===storyType(state))html+=storyLink();
  html+='<p><strong>'+status(job)+'</strong> · '+topic+(districts[state.site][3]===type?' · Local priority':'')+'</p>';
  if(state.month===term)html+=main('election','See results');
  else if(state.decision)html+=main('next','Resolve the council vote first');
  else if(needsManifesto(state))html+=main('manifesto','Publish five promises first');
  else if(type===3&&streetEvent(state,'delay'))html+='<p>Headquarters froze drainage work here for three months.</p>'+main('next','Next month');
  else if(job.banner&&!job.closed){
    html+=politicalCard(3,'All 68 are up. People can walk single file. Sideways.')+
      '<p>'+(job.covered?'The path underneath has '+job.covered+' repair points left.':'Clear the banner, then repair the path.')+'</p>'+
      row('banner-remove','Remove the cutout',independent(state)?'Volunteers +2':'Party −8')+row('banner-move','Move it to private land','Preserve your support','₹1L',state.cash<1)+
      row('banner-ignore','Leave it up',job.ignored?'Safety penalty active':'Safety −5','',!!job.ignored);
  }
  else if(job.life)html+='<p>One point of wear per month. Heavy lorries and monsoon rain can speed that up.</p>'+main('files','Check the other streets');
  else if(job.closed)html+='<p>The problem is still here. The inspection will reopen the file and cost 2 trust.</p>'+main('files','Back to the files');
  else if(state.busy)html+='<p>Your crew is out on another job.</p>'+main('next','Next month');
  else{
    const action='work'+type;
    const delayed=permitDelayed(state,type);
    const detail=delayed?'Permit delayed until next month. Goodwill 50 or a local endorsement waives the delay.':
      'Lasting repair · '+repairLife+' durability'+(independent(state)?' · Volunteers +1':'');
    html+='<div class="summary">₹'+state.cash+' lakh available · One job this month</div>'+
      row(action+'0',patch,'Quick fix · 5 durability','₹'+cheap+'L',state.cash<cheap)+
      row(action+'1',rebuild,detail,'₹'+contractPrice(state,type)+'L',delayed||state.cash<contractPrice(state,type))+
      row(action+'2','Close on paper',(independent(state)?'Volunteers −3':'Party +3')+' · Integrity −5 · Reopens in 2 months. Crew stays available.','Free');
  }
  if(!lesson)html+=row('locate'+type,'Show on map',streetName(state.site,type));
  show(streetName(state.site,type)+' · File '+fileNumber(state.site,type),job.banner?'Party cutout':label,html);
}
function files(){
  const [name,place,detail]=districts[state.site];
  const risk=safety(state,state.site);
  const rows=state.sites[state.site].map((job,i)=>'<button class="row" data-action="job'+i+'">'+portrait(job.person,job.life?1:-1)+'<span>'+issues[i][0]+'<span>'+streetName(state.site,i)+' · '+status(job)+'</span></span>'+icon('right')+'</button>').join('');
  show(name,place,'<p>'+detail+'</p><div class="summary">Street safety '+risk+'/100 · Approval '+neighbourhood(state,state.site)+'%</div>'+storyLink()+rows+siteButton());
}
function sites(){
  show('Chennai · Five neighbourhoods','The ward','<p>One crew and a shared budget. Select a neighbourhood to visit.</p>'+districts.map(([name,place],i)=>row('site'+i,name+(i===state.site?' · Here':''),place+' · '+state.sites[i].filter(openIssue).length+' open','Safety '+safety(state,i)+'/100')).join(''));
}
function budget(){
  show('Ward accounts','₹'+state.cash+' lakh available','<p>The ward receives ₹'+modes[state.mode].grant+' lakh each month. One crew can finish one repair each month. Unspent funds carry over.</p><p>Quick fixes last up to 5 months. Lasting repairs can hold for '+repairLife+'. Drains wear faster from October to December, especially in Eri Colony. A clogged drain also damages the road. Lorries accelerate wear in Harbour Street.</p>'+main('files','Review local files'));
}
function guide(){
  show(modes[state.mode].name+' · '+modes[state.mode].title,'Complaint Closed','<p>You’re the new councillor. Keep five neighbourhoods on your side for 60 months and win re-election.</p><p><b>1.</b> Tap a red pin or pedestrian to hear a complaint. Spend your monthly crew on a repair or close the file on paper.</p><p><b>2.</b> Change neighbourhoods at the top. Check Files for local priorities. Open Street voices in People to hear from neighbours and organise a response each quarter. Select Next month to refresh your crew and collect ₹'+modes[state.mode].grant+' lakh.</p><p><b>3.</b> Open People → Political contacts for one call a month. Check Election for your campaign forecast. In year 5 publish five promises and face the opposition.</p><p class="note">Drag to pan · Scroll to zoom · R to rotate · Space for next month · Esc to dismiss</p><p class="note">'+(saved?'Autosaved in this browser.':'Storage unavailable. Keep this tab open.')+' People, neighbourhoods and political events are fictional.</p>'+main('close','Back to the ward')+row('replay','Replay crash course','Practice without changing your save')+row('reset','New term','Choose difficulty'));
}
function journal(){
  const p=state.politics;
  show('Ward journal','The Madras Murmur','<p class="note">All the news that fits between the advertisements.</p>'+
    '<div class="summary">'+p.scandals+' disputed contracts · '+p.paper+' paper closures · '+p.repairs+' lasting repairs</div>'+
    '<h3>Achievements · '+p.badges.length+'/13</h3><p class="note">'+(p.badges.join(' · ')||'Try three VIP routes or six consecutive months without potholes.')+'</p>'+
    '<h3>Monthly editions &amp; public record</h3>');
  const entries=[...p.headlines,...state.history].sort((a,b)=>b.month-a.month);
  if(!entries.length)entries.push({month:0,text:'New councillor inherits sixty open complaints, one crew and a very full inbox.'});
  for(const entry of entries){
    const line=document.createElement('p');
    const date=document.createElement('small');
    date.textContent=dateLabel(entry.month);
    if(p.headlines.includes(entry))line.className='headline';
    line.append(date,entry.text);
    $('#content').append(line);
  }
}
function nextMonth(){
  if(state.month===term)return electionPage();
  if(needsManifesto(state))return manifesto();
  if(!state.decision){
    advance(state);
    render();
  }
  if(state.decision)return decision();
  if(state.month===term)return counting(0);
  if(state.history[0]?.month===state.month)toast(state.history[0].text);
}
function visit(id){
  state.site=id;
  render(true);
}
const actions={
  files,sites,budget,help:guide,next:nextMonth,election:electionPage,
  prev:()=>visit((state.site+4)%5),forward:()=>visit((state.site+1)%5),
  plus:()=>dolly(1.21),minus:()=>dolly(1/1.21),centre:homeView,
  rotate:()=>{angle+=pi/2;position()},
  news:journal,
  story:storyPage,people,politics,manifesto,resume,replay,reset:()=>setup(state.mode),choose:()=>setup(chosenMode),
  guided:()=>start(true),play:()=>start(false)
};
function act(action){
  if(lesson&&!permitted(action))return;
  const before=lesson;
  perform(action);
  if(before&&lesson)teach(before+1);
}
function perform(action){
  if(dialog.open)dialog.close();
  if(action.startsWith('neighbours-'))return respondToStory(action.slice(11));
  if(action==='skip')return skipTutorial();
  if(action.startsWith('voice-')){
    const [,file,person]=action.split('-');
    return openWork(Number(file),Number(person));
  }
  if(action.startsWith('mode'))return setup(Number(action.slice(4)));
  if(action.startsWith('locate')){
    focus.copy(markerPoint(Number(action.slice(6))));
    zoom=1.95;
    position();
    return;
  }
  if(actions[action])return actions[action]();
  if(action.startsWith('site'))return visit(+action[4]);
  if(action.startsWith('job'))return openWork(Number(action.slice(3)));
  const completed=action.startsWith('work')&&work(state,Number(action.slice(4,-1)),Number(action.at(-1)));
  const voted=action.startsWith('vote')&&decide(state,+action[4]);
  if(completed||voted){
    render();
    if(voted&&needsManifesto(state))return manifesto();
    toast(state.history[0].text);
  }else campaignAction(action);
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button[data-action]');
  if(target)act(target.dataset.action);
  else if(e.target===dialog&&!lesson&&!choosing)dialog.close();
});
dialog.addEventListener('cancel',e=>{
  if(choosing||lesson)e.preventDefault();
  if(lesson)act('skip');
});
addEventListener('keydown',e=>{
  if(lesson||dialog.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key.toLowerCase()==='r')actions.rotate();
  if(e.code==='Space'&&document.activeElement.tagName!=='BUTTON'){
    e.preventDefault();
    nextMonth();
  }
});
$('#logo').innerHTML=icon('folder');
$('#camera').innerHTML=button('plus','plus','Zoom in')+button('minus','minus','Zoom out')+button('rotate','rotate','Rotate')+button('centre','zoom','Centre view');
$('nav').innerHTML=[['files','Files'],['map','Sites','sites'],['people','People'],['vote','Election','election'],['news','Journal'],['help','Guide']].map(([key,label,action])=>'<button data-action="'+(action||key)+'">'+(key==='people'?portrait(residents.length,1):icon(key))+label+'</button>').join('');
resize();
render(true);
addEventListener('resize',()=>{
  resize();
  renderer.render(scene,camera);
});
setup(state.mode);
let lastFrame=0;
function frame(now){
  requestAnimationFrame(frame);
  if(now-lastFrame<30)return;
  if(dialog.open&&lastFrame)return;
  anim+=min(.12,(now-lastFrame)/1000);
  lastFrame=now;
  moveStreet(anim);
  renderer.render(scene,camera);
}
requestAnimationFrame(frame);
