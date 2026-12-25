let chosenMode=1;
let practice=null;
let choosing=false;
let lesson=0;
const lessons=[
  null,
  ['job2','Start at the school','Normal view shows three urgent files. Tap the glowing pin by Anbu School.'],
  ['work21','Send the crew','Build the raised crossing. That uses this month’s crew. Calls and meetings are optional.'],
  ['next','End January','Select Next month. The monthly tracker resets and the new grant arrives.'],
  ['next','Read your briefing','The briefing explains changes since January. Open the required council vote.'],
  ['vote','Take the vote','Choose any response. Flex Babu’s banners can obstruct a footpath.'],
  ['city','Explore the city','Open City to see map layers and change neighbourhoods.'],
  ['sites','Compare neighbourhoods','Select Change neighbourhood. The five areas share one budget.'],
  ['site1','Visit Bazaar Road','Select Bazaar Road to see the market.'],
  ['inbox','Open your inbox','Review the local priorities and this quarter’s street voices.'],
  ['job1','Check the footpath','Open the footpath complaint to hear what residents say.'],
  ['close','Return to the city','Close this file. You can return through Inbox at any time.'],
  ['career','Check your progress','Open Career to see your forecast and five-year timeline.'],
  ['finish','You’re in charge','Tap a metric for details. Journal keeps your decisions and their consequences. Win over 50% after 60 months.']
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
  if(guided)teach(1);else briefing();
}
function resume(){
  choosing=false;
  if(state.month>=term)electionPage();else briefing();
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
