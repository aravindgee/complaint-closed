const appearances=[
  look(2,2,'curls black moustache'),look(3,0,'bun black studs'),
  look(1,4,'bob black round'),look(6,1,'short black beard'),
  look(4,3,'cap black'),look(2,6,'receding grey square moustache'),
  look(3,5,'wave black studs'),look(6,7,'bun grey square'),
  look(3,1,'bob black studs'),look(6,0,'cap black moustache'),
  look(2,6,'wave brown round'),look(1,3,'short black beard square'),
  look(4,7,'bun black'),look(2,1,'swept black square'),
  look(6,2,'bun silver studs'),look(3,5,'curls grey beard'),
  look(1,0,'bun black round'),look(2,7,'short silver moustache'),
  look(3,2,'scarf black round'),look(4,1,'wave black moustache'),
  look(6,4,'wave black studs'),look(3,6,'curls black beard'),
  look(2,5,'bob grey square'),look(1,7,'cap black beard'),
  look(2,2,'bun black square studs'),look(4,3,'curls black round'),
  look(3,4,'swept grey beard'),look(1,0,'bob brown round'),
  look(6,1,'short grey square moustache'),
  // Political cast, in directory order.
  look(5,7,'curls grey round'),look(2,3,'swept brown moustache'),
  look(3,5,'receding black beard'),look(1,4,'cap brown round'),
  look(7,6,'wave grey moustache'),look(6,8,'bun black round studs'),
  look(4,0,'short black square'),look(2,7,'bob auburn studs'),
  look(5,1,'beanie black beard'),look(6,3,'curls brown square'),
  look(1,8,'short silver round')
];
const officials=[
  ['Kayal','Ward engineer',()=>state.busy?'The crew is out. We can take another job next month.':'I have a crew ready. Red pins are the complaints we can work on.'],
  ['Iniyan','Party organiser',()=>independent(state)?'You have volunteers. I have a party van and three spare loudspeakers. Let’s talk.':!nomination(state).ticket?'Head office is getting restless. Have you considered a very large birthday card?':'We have the ticket. Now we need the votes.'],
  ['Dhevan','Works contractor',()=>state.cash<10?'Your budget is running low. I can do a patch for now.':'I can quote for the whole job or for a patch. Guess which one gets me another contract.'],
  ['Malar','Local reporter',()=>state.sites.flat().some(job=>job.closed)?'The dashboard says closed. My photographer says otherwise.':'I’m collecting stories from all five neighbourhoods. Which one should I visit first?'],
  ['Balan','Municipal auditor',()=>state.integrity<60?'There’s a suspiciously short gap between complaint and closure.':'Every receipt is here. Even the one for the receipt book.']
];

function staffCard(id,message){
  const [name,title,comment]=officials[id];
  return '<div class="person">'+portrait(residents.length+id)+'<div><small>'+name+' · '+title+'</small><p>“'+(message||comment())+'”</p></div></div>';
}
function people(){
  const neighbours=state.sites[state.site].map((job,i)=>{
    const [first,second]=localVoices(state.site,i);
    return '<button class="row" data-action="job'+i+'">'+portrait(first,job.life?1:-1)+
      '<span>'+residents[first][0]+' &amp; '+residents[second][0]+'<span>'+streetName(state.site,i)+' · '+issues[i][0]+'</span></span>'+icon('right')+'</button>';
  }).join('');
  show('Ward directory','People',storyLink()+row('politics','Political contacts','Meet all 11 · Call in a favour',icon('right'))+'<h3>Ward team</h3>'+officials.map((_,id)=>staffCard(id)).join('')+
    '<h3>'+currentSite()+'</h3>'+neighbours);
}

function storyLink(){
  const type=storyType(state),story=stories[type];
  const [a,b]=localVoices(state.site,type);
  const action=state.community.responses[state.site];
  return '<button class="row street-story" data-action="story"><span class="faces">'+
    portrait(a)+portrait(b)+'</span><span><small>'+(action?'Neighbours in action':'Street voices')+'</small>'+
    story.title+'<span>'+streetName(state.site,type)+' · '+(action?'Agreed':story.help?'Helping out':'In the way')+'</span></span>'+icon('right')+'</button>';
}
function storyPage(){
  const type=storyType(state),story=stories[type],c=state.community;
  const action=c.responses[state.site];
  const job=state.sites[state.site][type];
  const voices=localVoices(state.site,type).slice().sort((a,b)=>a-b);
  const neighbours=voices.map((id,i)=>'<div class="person">'+portrait(id)+'<div><small>'+
    residents[id][0]+' · '+residents[id][1]+'</small><p>“'+story.voices[i]+'”</p></div></div>').join('');
  const score=storyScore(state,state.site);
  const ended=state.month===term;
  const impact=job.life&&score<0?'Repair offsets the safety risk':'Safety '+(score>0?'+':'')+score;
  let html=neighbours+'<div class="summary">'+impact+' · '+(ended?'Term complete':
    (score>0?'Prevents':'Adds')+' one wear point at quarter end if repaired')+'</div>';
  if(action)html+='<p><b>'+story[action]+'</b></p><p>'+storyResult(story,action)+'</p>';
  else if(!ended){
    if(state.decision)html+=main('next','Resolve the council vote first');
    else if(needsManifesto(state))html+=main('manifesto','Publish your manifesto first');
    else{
      const busy=c.lastMeeting===state.month;
      html+='<p class="note">Choose one response this quarter. The new bonus replaces the current effect. Your crew still handles repairs.</p>'+
        row('neighbours-meet',story.meet,busy?'Meeting used this month':'Safety +4 · One ward meeting per month','Free',busy)+
        row('neighbours-fund',story.fund,'Safety +6 · No meeting needed','₹2L',state.cash<2);
    }
  }
  show('Street voices · '+currentSite()+' · '+(ended?'Final quarter':'Until '+dateLabel(state.month+2-state.month%3)),story.title,
    html+row('job'+type,issues[type][0],streetName(state.site,type)+' · '+status(job),icon('right'))+
      main('locate'+type,'See the street'));
}
function respondToStory(action){
  if(localMeeting(state,action)){
    render();
    storyPage();
  }
}
