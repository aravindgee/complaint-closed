let chosenMode=1;
let practice=null;
let choosing=false;
let gate=null;
let lesson=0;
const lessons=[
  null,
  ['job2','Start at the school','Normal view shows three urgent files. Tap the glowing pin by Anbu School.'],
  ['queue-2-1','Plan January’s repair','Queue a raised crossing for Anbu Nagar. You can still change the plan before spending anything.'],
  ['fill','Assign the other months','Choose Fill empty months to suggest repairs across the ward. Tap any month to change its job after the tutorial.'],
  ['run','Run your first quarter','Review the three jobs and their cost. Run the quarter to send the crew. A council vote will pause the plan in February.'],
  ['vote','Take the vote','Choose a response. Flex Babu’s banners can block a footpath. Your plan resumes after the vote.'],
  ['close','Check the results','The green report shows what changed over three months. Close the plan to explore the ward.'],
  ['city','Explore the city','Open City to see map layers and change neighbourhoods.'],
  ['sites','Compare neighbourhoods','Select Change neighbourhood. The five areas share one budget.'],
  ['site1','Visit Bazaar Road','Select Bazaar Road to see the market.'],
  ['inbox','Open your inbox','Review the local priorities and this quarter’s street voices.'],
  ['files','Find finished work','Your crew has already visited Bazaar Road. Select All local files to see completed jobs alongside open complaints.'],
  ['job1','Check the footpath','Open the repaired footpath file. Listen to the resident and check how much wear the repair can take.'],
  ['close','Return to the city','Close this file. You can return through Inbox at any time.'],
  ['career','Check your progress','Open Career to see your forecast and five-year timeline.'],
  ['finish','You’re in charge','Tap a metric for details. Journal keeps your decisions and their consequences. Use Plan quarter to play the next turn. Win over 50% after 20 quarters.']
];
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
    'Your family opens doors and expects favours. Keep a ticket score of 35 or more without letting suspect contracts cost you public trust.',
    'Thalaivar expects loyalty. Residents expect results. Reach a ticket score of 45 by February of year five or face the election without party backing.',
    'Your ballot place is secure, but few know your Tiffin Box symbol. Recruit volunteers, canvass and earn local endorsements. Some permits stall in the last month of a quarter.'
  ][state.mode];
  show('Term '+state.politics.terms+' · '+mode.title,'Win re-election',
    '<div class="summary">Win over 50% of the ward vote in five years.<br>20 quarters · 5 neighbourhoods · 1 crew</div>'+
    '<p>You’re the ward councillor. Voters remember how long their streets stayed safe. A last-minute patch can’t erase years of neglect.</p>'+
    '<h3>Your political challenge</h3><p>'+challenge+'</p>'+
    '<h3>Your first quarter</h3><p>Start with ₹'+state.cash+' lakh and a ₹'+mode.grant+' lakh monthly grant. Schedule one repair per month. Try a crossing at Anbu School, then check the market footpaths.</p>'+
    '<p class="note">Watch for council votes, monsoon damage and annual audits. In year five, make five promises and keep them through polling day.</p>'+
    main(gate,guided?'Start the crash course':'Visit Anbu Nagar'));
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
    '<div class="difficulty">'+cards+'</div><p class="note">'+selected.pitch+' Lasting repairs start at '+repairLife+' points in every career.</p>'+
    main('guided','Start with the crash course')+'<button class="skip" data-action="play">Play without tutorial</button>');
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
  if(state.month>=term)electionPage();else if(pending())nextTurn();else planner();
}
function replay(){
  practice=state;
  layer='normal';
  state=newTerm(state.mode);
  render(true);
  teach(1);
}
function teach(step){
  lesson=step;
  $('#coach').hidden=true;
  document.querySelectorAll('.highlight').forEach(el=>el.classList.remove('highlight'));
  document.body.classList.toggle('learning',!!step);
  if(!step)return;
  const [action,title,description]=lessons[step];
  const finish=action==='finish';
  const skip=practice?'Return to my term':finish?'Finish crash course':'Skip tutorial';
  const html='<div class="eyebrow">'+(practice?'Practice':'Crash course')+' · '+step+' / '+(lessons.length-1)+'</div><strong>'+title+'</strong><p>'+description+'</p>'+
    '<button data-action="skip">'+skip+'</button>';
  if(dialog.open){
    const note=document.createElement('div');
    note.className='lesson';
    note.innerHTML=html;
    $('#heading').after(note);
    for(const el of dialog.querySelectorAll('button')){
      el.disabled=el.disabled||!permitted(el.dataset.action);
    }
    $('#close').hidden=action!=='close';
  }else{
    const coach=$('#coach');
    coach.innerHTML=portrait(residents.length)+'<div>'+html+'</div>';
    coach.hidden=false;
  }
  const area=dialog.open?dialog:document;
  for(const el of area.querySelectorAll('button[data-action]')){
    if(permitted(el.dataset.action)&&el.dataset.action!=='skip')el.classList.add('highlight');
  }
}
function permitted(action){
  const target=lessons[lesson][0];
  return action==='skip'||action===target||(target==='vote'&&action.startsWith('vote'));
}
function skipTutorial(){
  teach(0);
  if(practice){
    state=practice;
    practice=null;
    render(true);
    resume();
  }
}
