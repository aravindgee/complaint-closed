let chosenMode=1;
let practice=null;
let choosing=false;
let lesson=0;
const lessons=[
  null,
  ['job2','Hear Uma’s complaint','Choose the red pin at the unsafe crossing by Anbu School.'],
  ['work21','Send the crew','Build the raised crossing for ₹11 lakh. It’s a local priority, so it matters more to voters here.'],
  ['next','Check the crossing','The stripes and signals are in place. Advance one month to free the crew and receive your next grant.'],
  ['vote','Take a council vote','Flex Babu wants 68 banners. Your vote affects the street, media coverage and party support.'],
  ['sites','Inspect the ward','Open Sites to compare all five neighbourhoods. They share the same budget and crew.'],
  ['site1','Visit Bazaar Road','Select Bazaar Road. The busy market has narrow streets and its own set of complaints.'],
  ['files','Find the local priority','Open Files to see all twelve complaints, including those beyond the screen.'],
  ['job1','Talk to a resident','Open Blocked footpath. A paper closure frees the crew but the resident will reopen the case.'],
  ['finish','You’re in charge','Use People → Political contacts for one call per month. Check Election for your ticket forecast. Win over half the vote after 60 months.']
];
function setup(mode=1){
  choosing=true;
  chosenMode=mode;
  const cards=modes.map(({name,title,cash,grant},i)=>
    '<button data-action="mode'+i+'" aria-pressed="'+(mode===i)+'"><small>'+name+'</small><b>'+title+'</b><span>₹'+cash+'L start<br>₹'+grant+'L / month</span></button>'
  ).join('');
  const selected=modes[mode];
  const resume=hasTerm?main('resume','Resume · '+currentSite()+' · '+dateLabel(state.month)):'';
  show('Chennai · Civic strategy','Complaint Closed',
    '<p>Five neighbourhoods, one crew and 60 months to win re-election.</p>'+resume+
    '<h3>'+(hasTerm?'New term · Choose difficulty':'Choose difficulty')+'</h3>'+
    '<div class="difficulty">'+cards+'</div><p class="note">Lasting repairs get '+selected.life+' durability points. Keep party support at '+selected.ticket+' or higher for a ticket.</p>'+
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
  state=newTerm(chosenMode);
  render(true);
  if(guided)teach(1);
}
function resume(){
  choosing=false;
  if(state.decision)decision();
  else if(state.month>=term)electionPage();
}
function replay(){
  practice=state;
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
    $('#close').hidden=true;
  }else{
    const coach=$('#coach');
    coach.innerHTML=portrait(residents.length)+'<div>'+html+'</div>';
    coach.hidden=false;
  }
  const area=dialog.open?dialog:document;
  for(const el of area.querySelectorAll('button[data-action]')){
    if(el.dataset.action.startsWith(action))el.classList.add('highlight');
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
