let chosenMode=1;
let practice=null;
let choosing=false;
let gate=null;
let lesson='';
function disclaimer(){
  choosing=true;
  gate='acknowledge';
  show('Complaint Closed · Chennai','Disclaimer',
    '<div class="disclaimer">'+icon('folder')+'<strong>For entertainment purposes only</strong></div>'+
    '<p>Complaint Closed is a work of fiction and satire set in an imagined version of Chennai.</p>'+
    '<p>All characters, political parties, organisations, neighbourhoods and incidents in the game are fictional. Any resemblance to actual people, living or dead, or to real groups, places or events is purely coincidental.</p>'+
    '<p class="note">The game makes no claims about real public officials, residents or civic institutions.</p>'+
    main('acknowledge','I acknowledge and continue'));
  $('#close').hidden=true;
  dialog.querySelector('.main').focus({preventScroll:true});
}
function introduction(guided){
  choosing=true;
  gate=guided?'beginGuide':'beginPlay';
  const mode=modes[state.mode];
  const challenge=[
    'Your family expects favours. Keep your ticket score at 35 or higher and watch the contracts you sign.',
    'Thalaivar expects loyalty. Reach a ticket score of 45 by February of year five to keep party backing.',
    'Few voters recognise your Tiffin Box symbol. Canvass and recruit volunteers to build support.'
  ][state.mode];
  show('Term '+state.politics.terms+' · '+mode.title,'Congratulations, Councillor!',
    '<p>You’ve inherited five neighbourhoods, 60 complaints, one crew and <b>₹'+state.cash+' lakh</b>. Your predecessor has switched off his phone.</p>'+
    '<div class="mission"><small>Your objective</small><strong>Win re-election in five years</strong>'+
    '<div class="briefStats"><div><small>Forecast</small><b>'+election(state).poll+'%</b></div><div><small>To win</small><b>Over 50%</b></div><div><small>Time left</small><b>20 quarters</b></div></div></div>'+
    '<p>Fix the problems residents care about. Voters remember how long repairs last.</p>'+
    '<p class="note">'+challenge+'</p>'+main(gate,'Take office '+icon('right')));
  $('#close').hidden=true;
}
function setup(mode=1){
  choosing=true;
  chosenMode=mode;
  const cards=modes.map(({name,title,cash,grant},i)=>
    '<button data-action="mode'+i+'" aria-pressed="'+(mode===i)+'"><small>'+name+'</small><b>'+title+'</b><span>₹'+cash+'L start<br>₹'+grant+'L / month</span></button>'
  ).join('');
  const selected=modes[mode];
  const resume=hasTerm?main('resume','Resume · '+currentSite()+' · '+dateLabel(state.month)):'';
  show('Chennai · Civic strategy','Complaint Closed',
    '<p>Five neighbourhoods, one crew and 20 quarters to win re-election.</p>'+resume+
    '<h3>'+(hasTerm?'New term · Choose difficulty':'Choose difficulty')+'</h3>'+
    '<div class="difficulty">'+cards+'</div><p class="note">'+selected.pitch+'</p>'+
    main('guided','Play the first 90 days · Guided')+'<button class="skip" data-action="play">Play without tutorial</button>');
  $('#close').hidden=true;
}
function start(guided){
  if(hasTerm&&choosing){
    choosing=false;
    show('New term','Replace your saved term?','<p>Starting <b>'+modes[chosenMode].title+'</b> will replace your current save.</p>'+
      main(guided?'guided':'play','Replace save and start')+row('choose','Back to difficulty'));
    return;
  }
  choosing=false;
  hasTerm=true;
  draft=[];
  layer='normal';
  state=newTerm(chosenMode);
  render(true);
  introduction(guided);
}
function resume(){
  choosing=false;
  if(state.opening)return openLesson(state.opening.stage);
  if(state.month>=term)electionPage();else if(pending())nextTurn();else planner();
}
function replay(){
  practice={state,layer,draft,located,focus:focus.clone(),zoom,angle};
  layer='normal';
  draft=[];
  state=newTerm(state.mode);
  render(true);
  openLesson('school');
}
function setLesson(stage){
  lesson=stage;
  document.body.dataset.lesson=stage;
  if(stage){
    state.opening??={};
    state.opening.stage=stage;
  }else delete state.opening;
}
function leaveLesson(){
  if(lesson==='impact')state.plan.until=null;
  if(!practice)folded=false;
  setLesson('');
  if(practice){
    ({state,layer,draft,located,focus,zoom,angle}=practice);
    practice=null;
    render();
    position();
  }else{
    render(true);
  }
}
function focusSchool(){
  focus.copy(markerPoint(2));
  zoom=2.15;
  position();
  if(innerWidth>=880)pan(min(innerWidth*.23,264),0);
  else pan(0,innerHeight*.38);
  renderer.render(scene,camera);
}
function schoolChoice(){
  focusSchool();
  const [name,role,remark]=residents[2];
  const job=issues[2];
  show('Day one · 8:45 AM · Anbu Nagar','The school crossing',
    '<div class="person">'+portrait(2,-1)+'<div><small>'+name+' · '+role+'</small><p>“'+remark+'”</p></div></div>'+
    '<p><b>How will you help?</b> You have ₹'+state.cash+' lakh. One crew can finish one repair a month.</p>'+
    row('school-0',job[2],'Quick fix · Up to 5 months','₹'+job[4]+'L')+
    row('school-1',job[3],'Lasting repair · Up to '+repairLife+' months','₹'+contractPrice(state,2)+'L')+
    row('school-2','Close on paper','No repair · '+(independent(state)?'Volunteers −3':'Party +3')+' · Integrity −5 · Reopens in March','Free'));
}
function engineerAdvice(empty){
  const paper=state.opening.choice===2;
  const crossing=state.plan.jobs[0]?.type===2&&state.plan.jobs[0]?.site===0;
  const advice=state.month>0?'We’re partway through the quarter. Change or clear any blocked job, then finish the plan.':
    !empty?'That’s one job per month. Check the costs, then run the quarter. We’ll stop for February’s council vote.':
    paper?'The file says closed. The children still need a crossing. The crew is free for all three months.':
    crossing?'That’s January sorted. Where should I send the crew in February and March?':
    'One crew, five neighbourhoods. Tap an empty month to pick a job or let me suggest the priorities.';
  return staffCard(0,advice);
}
function voteImpact(){
  const {before,index}=state.opening;
  const now=snapshot(state);
  const keys=independent(state)?['volunteers','trust','integrity','media','goodwill','cash']:['party','trust','integrity','media','goodwill','cash'];
  const result=keys.filter(k=>before[k]!==now[k]).map(k=>'<div class="split">'+statNames[k]+'<b>'+signed(now[k]-before[k])+(k==='cash'?' lakh':'')+'</b></div>').join('');
  const lines=[
    'The banners have their own space. The crowd still took over the street.',
    'One status update. No ladders. The pavement is clear.',
    'All 68 are up. The footpath is now a birthday card.',
    'The blood bank is delighted. We even found room for pedestrians.'
  ];
  show('February · Council result',motionFor(state,0)[2][index][0],politicalCard(3,lines[index])+
    '<p>Every vote has consequences. Watch your standing in <b>Career</b>.</p>'+result+
    '<div class="summary">Vote forecast &nbsp; '+before.poll+'% → '+now.poll+'%</div>'+
    main('continueQuarter','Finish the quarter '+icon('right')));
}
function firstReport(){
  const before=state.months[0].start,now=snapshot(state);
  const jobs=[0,1,2].map(m=>state.months[m].crew).filter(Boolean);
  const repaired=state.sites[0][2].life>0;
  const verdict=state.opening.choice===2?'The inspector reopened the crossing file in March. Trust fell by two points.':
    repaired?'Uma reports that the children can cross safely.':'Anbu School is still waiting for a safe crossing.';
  const effects=[['Approval','approval','%'],['Election forecast','poll','%'],['Open complaints','open',''],['Budget','cash','L']];
  show('April · Year 1 · 19 quarters left','Your first 90 days',
    '<p><b>'+jobs.length+' of 3 repairs completed</b> · ₹'+jobs.reduce((t,j)=>t+j.price,0)+' lakh spent on repairs. One birthday survived.</p>'+
    '<div class="recapGrid"><small>Ward record</small><small>Before</small><small>Now</small>'+
    effects.map(([label,k,suffix])=>'<span>'+label+'</span><span>'+before[k]+suffix+'</span><b>'+now[k]+suffix+'</b>').join('')+'</div>'+
    '<p>'+verdict+'</p>'+
    (state.sites[0][1].banner?'<p class="planWarning">Flex Babu’s cutout is blocking the footpath. Open the complaint to move or remove it.</p>':'')+
    '<p class="note">Next, choose repairs for April–June under <b>Your next move</b>. Use City to visit other areas and Inbox to hear residents.</p>'+
    main('finish',practice?'Return to my term':'Back to the ward '+icon('right')));
}
function openLesson(stage){
  setLesson(stage);
  saveTerm();
  if(stage==='school')return schoolChoice();
  if(stage==='plan')return planner();
  if(stage==='vote')return decision();
  if(stage==='impact')return voteImpact();
  if(stage==='report')return firstReport();
}
function teachAction(action){
  if(action==='skip'||action==='finish')return leaveLesson();
  if(lesson==='school'&&action.startsWith('school-')){
    const choice=+action.at(-1);
    if(choice===2)work(state,2,2);
    else schedule(state,0,{site:0,type:2,option:choice});
    state.opening.choice=choice;
    setLesson('plan');
    render(true);
    return planner();
  }
  if(lesson==='vote'&&action.startsWith('vote')){
    const index=+action.at(-1),before=snapshot(state);
    if(!decide(state,index))return decision();
    state.opening.before=before;
    state.opening.index=index;
    setLesson('impact');
    render();
    return voteImpact();
  }
  if(action==='continueQuarter'||action==='run'){
    const result=runPlan(state);
    const stage=result==='blocked'?'plan':state.decision?'vote':'report';
    setLesson(stage);
    render();
    if(stage==='plan')return planner('Plan paused. Change or clear the highlighted job.');
    if(stage==='vote')return decision();
    return firstReport();
  }
  if(action==='plan')return planner();
  if(!planAction(action))openLesson(lesson);
}
