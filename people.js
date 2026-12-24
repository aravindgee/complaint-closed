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
  look(6,1,'short grey square moustache')
];
const officials=[
  ['Kayal','Ward engineer',()=>state.busy?'The crew is out. We can take another job next month.':'I have a crew ready. Red pins are the complaints we can work on.'],
  ['Iniyan','Party organiser',()=>state.party<modes[state.mode].ticket?'Head office is getting restless. Have you considered a very large birthday card?':'We have the ticket. Now we need the votes.'],
  ['Dhevan','Works contractor',()=>state.cash<10?'Your budget is running low. I can do a patch for now.':'I can quote for the whole job or for a patch. Guess which one gets me another contract.'],
  ['Malar','Local reporter',()=>state.sites.flat().some(job=>job.closed)?'The dashboard says closed. My photographer says otherwise.':'I’m collecting stories from all five neighbourhoods. Which one should I visit first?'],
  ['Balan','Municipal auditor',()=>state.integrity<60?'There’s a suspiciously short gap between complaint and closure.':'Every receipt is here. Even the one for the receipt book.']
];
const speakers=[1,0,1,4,2,3,0,4,0,1,4,2,1,3,3];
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
  show('Ward directory','People',officials.map((_,id)=>staffCard(id)).join('')+
    '<h3>'+currentSite()+'</h3>'+neighbours);
}
