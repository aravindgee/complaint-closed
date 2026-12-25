function politicalCard(id,message){
  const [name,role,voice]=cast[id];
  return '<div class="person">'+portrait(residents.length+officials.length+id)+
    '<div><small>'+name+' · '+role+'</small><p>“'+(message||voice)+'”</p></div></div>';
}
function impact(choice){
  const [,cash,trust,party,integrity,effect,media,goodwill]=choice;
  const parts=[cash,trust,party,integrity,media,goodwill].map((n,i)=>n?
    ['₹','Trust ','Party ','Integrity ','Media ','Goodwill '][i]+(n>0?'+':'')+n+(i?'':'L'):'').filter(Boolean);
  if(effect)parts.push(effects[effect]);
  return parts.join(' · ');
}
function politicalStats(){
  const p=state.politics;
  return '<div class="summary">₹'+state.cash+'L · Approval '+election(state).support+'% · Party '+state.party+
    '<br>Integrity '+state.integrity+' · Media '+p.media+' · Goodwill '+p.goodwill+'</div>';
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
    const choice=calls[i].slice(1);
    const reason=id===4&&p.blacklisted?'Blacklisted after audit':id===4&&state.sites[state.site][0].life?
      'Road already repaired':id===3&&state.sites[state.site][1].banner?'Cutout already installed':'';
    return entry+row('call'+i,choice[0],reason||impact(choice),'',!!locked||!!reason||state.cash+choice[1]<0);
  });
  show('People · '+currentSite(),'Political contacts',politicalStats()+'<p>'+heading+'</p>'+
    '<p class="note">Goodwill of 65 or more saves ₹1L per lasting repair. Below 35 it costs ₹1L extra. Media affects approval. Suspect deals cost party and media support at audit.</p>'+
    cards.slice(0,calls.length).join('')+'<h3>On the campaign trail</h3>'+cards.slice(calls.length).join('')+main('people','Ward directory'));
}
function decision(){
  const {site,card}=state.decision;
  const [title,question,options,who]=motions[card];
  const rows=options.map((choice,i)=>row('vote'+i,choice[0],impact(choice),'',state.cash+choice[1]<0));
  show('Council vote · '+districts[site][0],title,politicalCard(who,question)+rows.join('')+politicalStats());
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
  show('Year 5 · '+parties[0],pending?heading:'Your manifesto',
    (pending?politicalCard(10,state.politics.ticket?'You have the ticket. Five promises. Try to remember them this time.':
      'The ticket went to someone else. File as an independent and prove us wrong. You start six points behind.'):'')+
    '<p>Keep each service working in at least three neighbourhoods on polling day. Each promise is worth +1 if kept or −1 if broken.</p>'+
    (pending?'<button class="main publish" data-action="publish" '+(selected.length===5?'':'disabled')+'>Publish '+selected.length+'/5 promises</button>':'')+
    '<div class="pledges">'+choices.join('')+'</div>'+(pending?'':main('election','Election')));
}
function electionPage(){
  const result=election(state);
  const {ticket,poll,win,rows,kept}=result;
  const p=state.politics,ended=state.month===term;
  const title=ended?(win?'Re-elected!':'Seat lost'):'Election forecast';
  const seats=rows.map(({approval,share,turnout,opposition:r},i)=>{
    const detail=ended?'You '+share+'% · Opposition '+(100-share)+'% · Turnout '+turnout+'%':
      'Approval '+approval+'% · Record '+trackRecord(state,i)+'% · '+districts[i][4]+'k voters';
    return row('site'+i,districts[i][0],detail,ended?'':share+'%')+
      (state.month>=49?'<p class="note"><b>'+r.name+' · '+r.group+'</b> · −'+r.loss+'<br>“'+r.quote+'” '+r.memory+'</p>':'');
  });
  const status=p.ticket===null?'Ticket forecast '+nomination(state).score+' / '+modes[state.mode].ticket:
    ticket?'Party nomination confirmed':'Independent · −6 points';
  const pledgeLink=needsManifesto(state)?main('manifesto','Choose five promises'):
    p.pledges.length?row('manifesto','Manifesto',kept+' of 5 promises met',icon('right')):'';
  show(ended?'Final count · Term '+p.terms:(term-state.month)+' months to polling day',title,
    '<div class="poll">'+poll+'% <span>'+(ended?'vote share':'projected')+'</span></div>'+politicalStats()+
    '<p><b>'+status+'</b></p>'+pledgeLink+
    (ended?(win?main('continueTerm','Serve another term'):'')+row('reset','Start fresh','Choose a difficulty'):
      '<p class="note">Periyavar decides in February of year 5. Party loyalty, popularity, integrity, disputed deals and your previous result count. Win over 50% of votes, weighted by population and turnout.</p>'+
      row('politics','Political contacts','Call Flex Babu, Kandasamy and the ward regulars',icon('right'))) +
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
  if(action.startsWith('call')){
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
      electionPage();
    }
  }else if(action.startsWith('count'))counting(+action.slice(5));
  else if(action==='continueTerm'){
    state=nextTerm(state);
    render(true);
  }
}
