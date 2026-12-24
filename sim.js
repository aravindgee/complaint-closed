'use strict';
const min=Math.min, max=Math.max;
const clamp=(value,low=0,high=100)=>max(low,min(value,high));
const term=60;
const districts=[
  ['Anbu Nagar','School gates','Parents want a safe crossing before the morning bell.',2,4],
  ['Bazaar Road','Flower market','Traders need customers to reach the stalls on foot.',1,6],
  ['Eri Colony','Canal bank','Residents lose their shortest way home every monsoon.',3,4],
  ['Tech Corridor','Office junction','Night shifts end long after the last shuttle.',1,5],
  ['Harbour Street','Fishing quay','Heavy lorries chew through the road surface.',0,5]
];
const issues=[
  ['Potholes','Road','Patch the holes','Relay the road',2,9],
  ['Blocked footpath','Walking','Clear the path','Protect with bollards',2,8],
  ['Unsafe crossing','Safety','Paint a zebra crossing','Build a raised crossing',3,11],
  ['Clogged drain','Drainage','Clear the silt','Rebuild the drain',2,10]
];
const residents=[
  ['Rafi','Auto driver','My suspension has resigned. Shall I send you its letter?','I got through with a full cup of tea. First time this year.','Same hole, new address. It’s moved half a metre.'],
  ['Valli','Flower seller','I need space for my flowers. My customers need space to walk. Can we have both?','They can stop for jasmine and still leave room for a pram.','The scooters are back. Shall I sell helmets too?'],
  ['Uma','Schoolteacher','I teach them to use the crossing. They’d like to know where it is.','This morning the children crossed together. Even the bus waited.','My class painted a crossing on paper. It lasted longer.'],
  ['Siva','Sanitation worker','The drain has a garden growing in it. Shall I water it?','Water goes down the drain now. Revolutionary.','One shower and we’re back to fishing rubbish out of the grille.'],
  ['Jaya','Delivery rider','Eight minutes to deliver. Six to get around that crater.','The curd arrived as curd today.','My customer just sent a map of the potholes. Again.'],
  ['Mani','Retired librarian','I came out for a walk. Halfway along I became traffic.','I made it to the library without stepping off the kerb.','I see the footpath has gone back to storing cars.'],
  ['Nila','Night-shift nurse','I can see the bus stop. Getting across is a different matter.','Drivers can see where to stop. I can finally catch that bus.','The crossing has disappeared before my next rotation.'],
  ['Amudha','Tea stall owner','Two teas, one coffee and a boat for table three.','The lane is dry. I’ve put the stools back out.','There goes the bottom shelf again.']
];
// Each option changes the treasury (lakhs), public trust, party support and integrity.
const motions=[
  ['A birthday of some importance','The district secretary wants a giant birthday cutout. The organising committee has measured the footpath twice.',[
    ['Hire a private courtyard',-3,1,5,1],['Print a tiny card',0,3,-5,2],['Use the footpath',0,-4,9,-4,'banner']]],
  ['The ceremonial toilet','The public toilet is ready. The guest of honour has an opening in four months.',[
    ['Unlock it today',0,4,-5,2],['Wait for the ribbon',0,-4,7,-2],['Open now, hold a tour later',-3,2,3,0]]],
  ['A very short motorcade','An emergency grant covers the exact route of a visiting dignitary. The bus depot is one turn away.',[
    ['Request the longer route',3,3,-4,1],['Stick to the approved route',5,-2,5,0],['Publish a ward-wide repair plan',-2,2,0,4]]],
  ['A surprise inspection','Tuesday, 10.30 am. Everyone has received the surprise inspection itinerary, including the tea stall.',[
    ['Hire an extra cleaning shift',-4,3,3,1],['Show the inspector the backlog',0,-1,-3,6],['Move the bins round the corner',0,-2,6,-6]]],
  ['The tender recommendation','A party organiser recommends a cousin whose main experience is photographing road openings.',[
    ['Run an open tender',-2,2,-3,5],['Invite competing bids',-3,1,2,3],['Approve the family discount',7,-2,6,-9]]],
  ['Prime time','A panel of nine is debating a single missing manhole cover. The anchor wants a tenth opinion.',[
    ['Send the repair crew',-2,4,0,1],['Release the inspection record',0,1,-2,4],['Blame the previous council',0,-2,6,-3]]],
  ['The photo opportunity','A photographer needs a crowd to celebrate a new bus shelter. The bus is running late.',[
    ['Wait with the commuters',0,3,-3,1],['Hire a brass band',-3,0,7,0],['Ask for an extra bus',-5,5,1,0]]],
  ['Minutes of the meeting','The committee to reduce paperwork has requested 400 printed copies of its preliminary findings.',[
    ['Share a public copy online',0,1,-2,4],['Print all 400',-3,0,6,0],['Set up a library reading table',-2,3,1,1]]],
  ['A change of portfolio','Your engineer is up for transfer just as a project starts. The replacement knows the ward only from a campaign postcard.',[
    ['Fund a handover',-4,3,2,1],['Appeal in public',0,2,-4,4],['Have the team cover both roles',0,-3,5,0]]],
  ['One plaque, four names','Four dignitaries want top billing on a tiny inauguration plaque.',[
    ['Thank the workers instead',0,4,-5,3],['Commission four plaques',-5,-1,8,0],['Put the budget on the plaque',-1,2,-1,5]]],
  ['The audit file','The invoice says forty benches. Your team counted thirty-nine and a very comfortable wall.',[
    ['Request a refund',3,1,-5,4],['Sign off on the wall',0,-3,5,-8],['Order a full inspection',-3,3,0,5]]],
  ['Festival shopping','The traders want stalls. Pedestrians want space. A delegation has arrived with a tape measure.',[
    ['Mark out vending bays',-4,5,2,2],['Close the street to stalls',0,-2,-2,4],['Give the whole kerb to sponsors',5,-4,5,-4,'banner']]],
  ['The campaign van','Your organisers want a loudspeaker test outside a hospital. The proposed test lasts three hours.',[
    ['Switch to leaflets',-3,2,4,0],['Cancel it',0,3,-4,2],['Approve the sound check',0,-5,7,-3]]],
  ['Polling season','A strategist suggests replacing the complaints desk with a desk that accepts compliments.',[
    ['Keep both open',-3,2,3,1],['Ask residents to chair the desk',0,3,-4,5],['Accept compliments only',0,-6,7,-7]]],
  ['The final newsletter','The printers want a headline. A colleague suggests “Every single complaint closed”.',[
    ['Print the actual numbers',0,1,-2,5],['Invite residents to write it',-3,4,1,2],['Go with the suggestion',0,-3,6,-8]]]
];
function newTerm(){
  return {month:0,site:0,cash:44,party:50,integrity:70,trust:0,busy:false,decision:null,
    history:[], record:districts.map(()=>0), sites:districts.map((_,site)=>issues.map((_,type)=>({
      life:0,closed:0,repairs:0,reported:false,person:type+4*((site+type)%2),banner:false,lasting:false
    })))};
}
const openIssue=job=>!job.life&&!job.closed;
const activeJobs=s=>s.sites.flat().filter(openIssue).length;
function streetScore(s,site){
  const condition=s.sites[site].map(job=>job.life?1:0);
  const priority=districts[site][3];
  const upkeep=condition.reduce((total,c)=>total+c,0);
  return upkeep*18+condition[priority]*28;
}
function trackRecord(s,site){
  return s.month?Math.round(s.record[site]/s.month):0;
}
function neighbourhood(s,site){
  const delivery=.31*streetScore(s,site)+.28*trackRecord(s,site);
  return clamp(Math.round(27+delivery+s.trust+(s.integrity-60)/6));
}
function safety(s,site){
  const [road,path,crossing,drain]=s.sites[site];
  const wet=s.month%12>=9;
  const trafficRisk=site===3||site===4?10:0;
  let risk=0;
  if(!road.life)risk+=15+trafficRisk;
  if(!path.life)risk+=22;
  if(!crossing.life)risk+=30;
  if(!drain.life)risk+=wet?23:8;
  return 100-risk;
}
function election(s){
  const votes=districts.map((district,i)=>neighbourhood(s,i)*district[4]);
  const voters=districts.reduce((sum,district)=>sum+district[4],0);
  const support=Math.round(votes.reduce((a,b)=>a+b,0)/voters);
  const ticket=s.party>=45;
  const poll=clamp(support-(ticket?0:6));
  return {support,ticket,poll,win:poll>50};
}
function logNews(s,message){
  s.history.unshift({month:s.month,text:message});
  s.history.length=min(s.history.length,30);
}
function canWork(s,job){
  return !s.busy&&!s.decision&&s.month<term&&openIssue(job);
}
function work(s,type,option){
  const job=s.sites[s.site][type];
  if(!canWork(s,job)||![0,1,2].includes(option))return false;
  const label=districts[s.site][0]+' · ';
  if(option===2){
    job.closed=2;
    s.integrity=clamp(s.integrity-5);
    s.party=clamp(s.party+3);
    logNews(s,label+'File closed. The inspector will return in two months.');
  }else{
    const price=issues[type][4+option];
    if(s.cash<price)return false;
    s.cash-=price;
    job.life=option?30:5;
    job.lasting=option===1;
    job.repairs++;
    job.banner=false;
    s.busy=true;
    logNews(s,label+issues[type][2+option]+' · ₹'+price+'L spent.');
  }
  return true;
}
function decide(s,index){
  const choice=s.decision&&motions[s.decision.card][2][index];
  if(!choice||s.cash+choice[1]<0)return false;
  const [label,cash,trust,party,integrity,effect]=choice;
  s.cash+=cash;
  s.trust=clamp(s.trust+trust,-18,10);
  s.party=clamp(s.party+party);
  s.integrity=clamp(s.integrity+integrity);
  if(effect==='banner'){
    const job=s.sites[s.decision.site][1];
    Object.assign(job,{life:0,closed:0,banner:true});
  }
  logNews(s,label+(effect?' · A cutout blocks the footpath in '+districts[s.decision.site][0]+'.':'.'));
  s.decision=null;
  return true;
}
function advance(s){
  if(s.month>=term||s.decision)return false;
  s.sites.forEach((_,site)=>s.record[site]+=streetScore(s,site));
  s.month++;
  s.busy=false;
  const rain=s.month%12>=9;
  s.sites.forEach((jobs,site)=>{
    jobs.forEach((job,type)=>{
      if(job.closed){
        if(--job.closed===0){
          job.reported=true;
          s.trust=max(-18,s.trust-2);
          logNews(s,districts[site][0]+' · '+residents[job.person][0]+' reopened the file. Trust −2.');
        }
      }else if(job.life){
        let wear=1;
        if(rain&&(type===3||(!jobs[3].life&&type===0)))wear+=site===2?2:1;
        if(site===4&&type===0&&s.month%3===0)wear++;
        job.life=max(0,job.life-wear);
        if(!job.life)logNews(s,districts[site][0]+' · '+issues[type][0]+' reported again.');
      }
    });
  });
  if(s.month===term)return true;
  s.cash+=7;
  if(s.month%12===9)logNews(s,'Monsoon begins. Unprotected roads and drains wear faster through December.');
  if(s.month%4===1)s.decision={card:Math.floor(s.month/4),site:s.site};
  return true;
}
