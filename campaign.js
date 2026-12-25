function politicalCard(id,message){
  const [name,role,voice]=cast[id];
  return '<div class="person">'+portrait(residents.length+officials.length+id)+
    '<div><small>'+name+' · '+role+'</small><p>“'+(message||voice)+'”</p></div></div>';
}
function impact(choice){
  const [,cash,trust,party,integrity,effect,media,goodwill]=choice;
  const parts=[cash,trust,party,integrity,media,goodwill].map((n,i)=>n?
    ['₹','Trust ',supportLabel(state)+' ','Integrity ','Media ','Goodwill '][i]+(n>0?'+':'')+n+(i?'':'L'):'').filter(Boolean);
  if(effect)parts.push(effects[effect]);
  return parts.join(' · ');
}
function politicalStats(){
  const p=state.politics;
  return '<div class="summary">₹'+state.cash+'L · Approval '+election(state).support+'% · '+supportLabel(state)+' '+supportLevel(state)+
    '<br>Integrity '+state.integrity+' · Media '+p.media+' · Goodwill '+p.goodwill+'</div>';
}
function tiffinBadge(){
  return '<span class="tiffin">'+svg('<circle cx="24" cy="24" r="23" fill="#ffcb51"/><g stroke="#172f3f" stroke-width="2.6" stroke-linejoin="round"><path d="M18 15V9H30V15" fill="none"/><rect x="11" y="15" width="26" height="23" rx="5" fill="#fff8db"/><path d="M11 22H37V30H11Z" fill="#67c4b2"/><path d="M24 15V38M9 15H39"/></g>')+'Tiffin Box</span>';
}
function volunteerPanel(locked){
  const p=state.politics;
  const wait=p.fundMonth+3-state.month;
  return '<h3>'+tiffinBadge()+' campaign</h3><p class="note">Your organisers share the monthly call. Lasting repairs recruit one volunteer each.</p>'+
    row('team-canvass','Go door to door','Volunteers +4 · Symbol recognition '+p.outreach+'/3','₹1L',locked||state.cash<1||(p.outreach===3&&p.volunteers===100))+
    row('team-fund','Crowdfund repairs',wait>0?'Available in '+wait+' month'+(wait===1?'':'s'):'Once every three months. More volunteers bring in more donations.','+₹'+fundraising(state)+'L',locked||wait>0);
}
function politics(){
  const p=state.politics;
  const locked=p.call===state.month||state.decision||needsManifesto(state)||state.month===term;
  const heading=state.month===term?'The votes are in.':state.decision?'Resolve the council vote before calling.':
    needsManifesto(state)?'Publish your manifesto first.':locked?'You’ve used this month’s call.':'One call per month. Your repair crew stays available.';
  const order=[...calls.map(c=>c[0]),2,6,8,9,10];
  const cards=order.map((id,i)=>{
    let entry=politicalCard(id);
    if(i>=calls.length)return entry;
    const choice=careerChoice(state,calls[i].slice(1));
    const reason=id===4&&p.blacklisted?'Blacklisted after audit':id===4&&state.sites[state.site][0].life?
      'Road already repaired':id===3&&state.sites[state.site][1].banner?'Cutout already installed':'';
    return entry+row('call'+i,choice[0],reason||impact(choice),'',!!locked||!!reason||state.cash+choice[1]<0);
  });
  show('People · '+currentSite(),'Political contacts',politicalStats()+'<p>'+heading+'</p>'+
    (independent(state)?volunteerPanel(locked):'')+
    '<p class="note">Goodwill of 65 or more saves ₹1L per lasting repair. Below 35 it costs ₹1L extra. Media affects approval. Suspect deals cost campaign and media support at audit.</p>'+
    cards.slice(0,calls.length).join('')+'<h3>On the campaign trail</h3>'+cards.slice(calls.length).join('')+main('people','Ward directory'));
}
function decision(){
  const {site,card}=state.decision;
  const [title,question,options,who]=motionFor(state,card);
  const rows=options.map((choice,i)=>row('vote'+i,choice[0],impact(careerChoice(state,choice,card)),'',state.cash+choice[1]<0));
  show('Council vote · '+monthNames[state.month%12]+' · '+districts[site][0],title,politicalCard(who,question)+
    (lesson?'<p class="note">Your first council vote. Choose a response and see who approves.</p>':state.plan.until?'<p class="note">Your plan resumes after this decision.</p>':'')+rows.join('')+politicalStats()+
    (!lesson&&state.plan.until?'<button class="skip" data-action="pause">Keep the plan paused after voting</button>':''));
}
let draft=[];
function manifesto(){
  const pending=needsManifesto(state);
  const selected=pending?draft:state.politics.pledges;
  const choices=promises.map((name,i)=>{
    const kept=fulfilled(state,i),checked=selected.includes(i);
    if(!pending&&!checked)return '';
    return '<button class="row pledge" aria-pressed="'+checked+'" data-action="pledge'+i+'" '+
      (!pending||(!checked&&selected.length===5)?'disabled':'')+'><span>'+name+'</span><b>'+kept+'/5 '+(checked?'✓':'')+'</b></button>';
  });
  const heading=state.politics.ticket?'You have the ticket':'Independent campaign';
  const organiser=independent(state)?9:10;
  const message=independent(state)?'Your '+state.politics.symbol+' is on the ballot. Choose five promises the volunteers can take door to door.':
    state.politics.ticket?'You have the ticket. Five promises. Try to remember them this time.':
    'The ticket went to someone else. File as an independent and prove us wrong. You start six points behind.';
  show('Year 5 · '+(independent(state)?state.politics.symbol:state.politics.ticket?parties[0]:'Independent'),pending?heading:'Your manifesto',
    (pending?politicalCard(organiser,message):'')+
    '<p>Keep each service working in at least three neighbourhoods on polling day. Each promise is worth +1 if kept or −1 if broken.</p>'+
    (pending?'<button class="main publish" data-action="publish" '+(selected.length===5?'':'disabled')+'>Publish '+selected.length+'/5 promises</button>':'')+
    '<div class="pledges">'+choices.join('')+'</div>'+(pending?'':main('election','Election')));
}
function campaignGuide(){
  if(!independent(state))return state.politics.ticket===null?
    'Thalaivar decides in February of year 5. Party loyalty, popularity, integrity, disputed deals and your previous result count.':
    'Your ballot place is confirmed. Keep your promises and defend your record.';
  return 'Your ballot place is guaranteed. Start 12 points behind. Recover one point per 15 volunteers, local endorsement and level of symbol recognition. Keep three repairs active in a neighbourhood, including its priority, to earn its endorsement.';
}
function electionPage(){
  const result=election(state);
  const {ticket,poll,win,rows,kept}=result;
  const p=state.politics,ended=state.month===term;
  const title=ended?(win?'Re-elected!':'Seat lost'):'Election forecast';
  const seats=rows.map(({approval,share,turnout,opposition:r},i)=>{
    const detail=ended?'You '+share+'% · Opposition '+(100-share)+'% · Turnout '+turnout+'%':
      'Approval '+approval+'% · Record '+trackRecord(state,i)+'% · '+districts[i][4]+'k voters';
    const group=independent(state)?'<p class="note">'+supporters[i]+' · '+(endorsed(state,i)?'Endorsed ✓':issues[districts[i][3]][0]+' is the priority')+'</p>':'';
    return row('site'+i,districts[i][0],detail,ended?'':share+'%')+group+
      (state.month>=49?'<p class="note"><b>'+r.name+' · '+r.group+'</b> · −'+r.loss+'<br>“'+r.quote+'” '+r.memory+'</p>':'');
  });
  const reach=campaignReach(state);
  const status=independent(state)?tiffinBadge()+' · Recognition '+p.outreach+'/3 · Campaign '+(reach>0?'+':'')+reach:
    p.ticket===null?'Ticket forecast '+nomination(state).score+' / '+modes[state.mode].ticket:
    ticket?'Party nomination confirmed':'Independent · −6 points';
  const pledgeLink=needsManifesto(state)?main('manifesto','Choose five promises'):
    p.pledges.length?row('manifesto','Manifesto',kept+' of 5 promises met',icon('right')):'';
  show(ended?'Final count · Term '+p.terms:(term-state.month)+' months to polling day',title,
    '<div class="poll">'+poll+'% <span>'+(ended?'vote share':'projected')+'</span></div>'+politicalStats()+
    '<p><b>'+status+'</b></p>'+pledgeLink+(ended?quarterSummary():'')+
    (ended?(win?main('continueTerm','Serve another term'):'')+row('reset','Start fresh','Choose a difficulty'):
      '<p class="note">'+campaignGuide()+' Win over 50% of votes, weighted by population and turnout.</p>'+
      row('politics','Political contacts',independent(state)?'Organise volunteers and crowdfund repairs':'Call Flex Babu, Kandasamy and the ward regulars',icon('right'))) +
    '<h3>'+(ended?'Neighbourhood results':'Local races')+'</h3>'+seats.join('')+row('news','Ward record',p.badges.length+' achievements'));
}
function counting(i){
  const {rows}=election(state);
  const revealed=rows.slice(0,i+1);
  const total=revealed.reduce((n,r)=>n+r.votes,0);
  const share=revealed.reduce((n,r)=>n+r.votes*r.share,0)/total;
  show('Counting day · '+(i+1)+' of 5',districts[i][0],
    politicalCard(7,'We have numbers. Please stop waving the exit poll at the camera.')+
    '<div class="summary">Running vote share '+share.toFixed(1)+'% · '+total.toLocaleString('en-IN')+' votes counted</div>'+
    revealed.map((r,j)=>'<p><b>'+districts[j][0]+'</b> · Turnout '+r.turnout+'%<br>You '+r.share+'% · Opposition '+(100-r.share)+'%</p>').join('')+
    (i<4?main('count'+(i+1),'Count '+districts[i+1][0]):'')+main('election','See final results'));
}
function campaignAction(action){
  if(action.startsWith('team-')){
    if(volunteerAction(state,action.slice(5))){
      render();
      toast(state.history[0].text);
    }
  }else if(action.startsWith('call')){
    if(callContact(state,+action.slice(4))){
      render();
      toast(state.history[0].text);
    }
  }else if(action.startsWith('banner-')){
    if(handleBanner(state,action.slice(7))){
      render();
      toast(state.history[0].text);
    }
  }else if(action.startsWith('pledge')&&needsManifesto(state)){
    const i=+action.slice(6);
    if(draft.includes(i))draft=draft.filter(n=>n!==i);
    else if(draft.length<5)draft.push(i);
    const scroll=dialog.scrollTop;
    manifesto();
    dialog.scrollTop=scroll;
  }else if(action==='publish'){
    if(publish(state,draft)){
      draft=[];
      render();
      if(state.plan.until)return drivePlan(state.plan.until);
      planner();
    }
  }else if(action.startsWith('count'))counting(+action.slice(5));
  else if(action==='continueTerm'){
    state=nextTerm(state);
    render(true);
    introduction(false);
  }
}
