'use strict';
const min=Math.min, max=Math.max;
const clamp=(value,low=0,high=100)=>max(low,min(value,high));
const term=60;
const repairLife=30;
const modes=[
  {name:'Easy',title:'Political Heir',cash:65,grant:10,ticket:35,party:68,goodwill:60,
    pitch:'Your family can secure a ticket. They also want contracts, plaques and a very large pair of scissors.'},
  {name:'Standard',title:'MLA Aspirant',cash:44,grant:7,ticket:45,party:50,goodwill:50,
    pitch:'Keep the ward happy and earn a ticket from Thalaivar. Lose the nomination and campaign on your own.'},
  {name:'Hard',title:'Independent Candidate',cash:26,grant:5,ticket:null,party:0,goodwill:40,
    pitch:'Your ballot place is guaranteed. Build a volunteer team, raise donations and win local endorsements.'}
];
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
  ['Clogged drain','Drainage','Clear the silt','Rebuild the drain',2,10],
  ['Dark street','Lighting','Replace the bulb','Fit a new LED pole',1,6],
  ['Rubbish pile','Sanitation','Send a collection cart','Install covered bins',1,6],
  ['No bus shelter','Transit','Put up a shade cloth','Build a covered stop',2,9],
  ['Open manhole','Sewerage','Fit a temporary cover','Replace the frame and lid',2,7],
  ['Building debris','Walking','Haul away the rubble','Fence the construction site',2,8],
  ['Missing ramp','Access','Lay a portable ramp','Lower the kerb',1,6],
  ['Speeding','Traffic','Add rumble strips','Build a speed table',2,9],
  ['Leaking main','Water','Clamp the leak','Replace the pipe',3,10]
];
// The middle street in each direction passes through the original junction.
const plans=[
  {x:[-15,0,16],z:[-16,0,15],side:1.55,
    names:['Library Lane','School Road','Garden Avenue','Tank Street','Anbu Main Road','Playground Road']},
  {x:[-13,0,13],z:[-12,0,11],side:1.35,
    names:['Silk Street','Flower Road','Bangle Lane','Spice Lane','Bazaar Main Road','Clock Tower Road']},
  {x:[-19,0,15],z:[-14,0,18],side:1.45,
    names:['Bund Road','Canal Street','Lotus Lane','Lake View Road','Eri Main Road','Grove Street']},
  {x:[-14,0,18],z:[-17,0,14],side:1.95,
    names:['Campus Drive','Tech Avenue','Shuttle Road','Glasshouse Road','Link Road','Canteen Street']},
  {x:[-18,0,13],z:[-16,0,16],side:1.75,
    names:['Jetty Lane','Harbour Street','Ice Factory Road','Dock Road','Auction Road','Lorry Lane']}
];
// [column, row, outbound direction] clockwise from south towards east.
const locations=[
  [1,1,0],[1,1,1],[1,1,2],[1,1,3],
  [0,1,2],[2,1,0],[1,0,1],[1,2,3],
  [0,0,3],[2,0,2],[0,2,0],[2,2,1]
];
function fileLocation(site,index){
  // The water main runs inland from the last junction on the quay.
  return site===4&&index===11?[2,2,3]:locations[index];
}
function streetName(site,index){
  const [column,row,direction]=fileLocation(site,index);
  const names=plans[site].names;
  return names[direction%2?row+3:column];
}
function fileNumber(site,index){
  return index<4?101+site*4+index:121+site*8+index-4;
}
const residents=[
  ['Rafi','Auto driver','My suspension has resigned. Shall I send you its letter?','I got through with a full cup of tea. First time this year.','Same hole, new address. It’s moved half a metre.'],
  ['Valli','Flower seller','I need space for my flowers. My customers need space to walk. Can we have both?','They can stop for jasmine and still leave room for a pram.','The scooters are back. Shall I sell helmets too?'],
  ['Uma','Schoolteacher','I teach them to use the crossing. They’d like to know where it is.','This morning the children crossed together. Even the bus waited.','My class painted a crossing on paper. It lasted longer.'],
  ['Siva','Sanitation worker','The drain has a garden growing in it. Shall I water it?','Water goes down the drain now. Revolutionary.','One shower and we’re back to fishing rubbish out of the grille.'],
  ['Jaya','Delivery rider','Eight minutes to deliver. Six to get around that crater.','The curd arrived as curd today.','My customer just sent a map of the potholes. Again.'],
  ['Mani','Retired librarian','I came out for a walk. Halfway along I became traffic.','I made it to the library without stepping off the kerb.','I see the footpath has gone back to storing cars.'],
  ['Nila','Night-shift nurse','I can see the bus stop. Getting across is a different matter.','Drivers can see where to stop. I can finally catch that bus.','The crossing has disappeared before my next rotation.'],
  ['Amudha','Tea stall owner','Two teas, one coffee and a boat for table three.','The lane is dry. I’ve put the stools back out.','There goes the bottom shelf again.'],
  ['Selvi','Tailor','I recognise my lane by the one streetlight that never comes on.','I can see the keyhole when I get home.','My phone is back on torch duty.'],
  ['Muthu','Fruit seller','The rubbish has its own postcode now.','The fruit stall smells of mangoes again.','The crows have booked a return visit.'],
  ['Kavya','Student','We take turns standing in the shadow of the bus stop sign.','There’s room in the shade for my whole class.','My umbrella is the bus shelter again.'],
  ['Iqbal','Cycle mechanic','I put a branch in the manhole. We need a lid before it takes root.','I can finally bring my warning branch home.','Who keeps borrowing this lid?'],
  ['Chitra','Home nurse','A pile of bricks is between me and my patient’s gate.','I can take the trolley right in.','The bricks are back. This time there’s sand too.'],
  ['Kannan','Accountant','My wheelchair gets me to the kerb. Then I have to ask for a lift.','I made the trip on my own today.','The edge has crumbled. I’m taking the long way round.'],
  ['Devi','Crossing guard','Drivers treat this stretch like the last lap of a race.','I can get the children across before the next car arrives.','Everyone’s racing through again.'],
  ['Gopi','Plumber','The street has running water. My flat would like some too.','We have pressure on the top floor again.','I can hear the leak from the third floor.'],
  ['Thara','Bus conductor','The street is so dark I can’t see anyone waving for the bus.','I spotted the last passenger in time.','The light went out halfway through my shift.'],
  ['Vasu','Bookseller','A stack of banana leaves just overtook my display of bestsellers.','I can put my books outside again.','My front step has become a collection point again.'],
  ['Farida','Lab technician','I’ve had three showers today. Two of them waiting for a bus.','The whole queue stayed dry.','Another wet commute. I’m bringing a towel.'],
  ['Suresh','School van driver','One wheel in that hole and I’ll have twelve parents calling.','I can drive straight to the school now.','The children spotted the hole before I did.'],
  ['Renu','Dance teacher','Getting over the cement bags takes a running jump.','My youngest pupils can walk in now.','Someone’s turned the lane into an obstacle course again.'],
  ['Kavin','New father','I have to lift the pram into traffic. Could we get a kerb ramp?','We made it all the way without waking the baby.','The pram caught on the broken kerb again.'],
  ['Meera','Veterinarian','Nobody slows down for the turn beside my clinic.','Even the lorries slow down now.','The racing has started up again.'],
  ['Palani','Canteen cook','We’ve got a fountain outside and a dry tap inside.','The rice is on. Thank you!','I’m carrying water from next door again.']
];
function localVoices(site,type){
  const pair=type<4?[type,type+4]:[type+4,type+12];
  return (site+type)%2?pair.reverse():pair;
}
function newCommunity(){
  return {responses:districts.map(()=>null),lastMeeting:-1};
}
function newTerm(mode=1){
  return {plan:{jobs:{},until:null},community:newCommunity(),politics:newPolitics(mode),mode,month:0,site:0,cash:modes[mode].cash,party:modes[mode].party,integrity:70,trust:0,busy:false,decision:null,
    history:[], record:districts.map(()=>0), sites:districts.map((_,site)=>issues.map((_,type)=>({
      life:0,closed:0,repairs:0,reported:false,person:localVoices(site,type)[0],banner:false,lasting:false
    })))};
}
function loadTerm(data){
  if(!Number.isInteger(data?.month)||data.sites?.length!==districts.length||
     data.record?.length!==districts.length)return newTerm();
  data.mode??=1;
  data.plan??={jobs:{},until:null};
  data.community??=newCommunity();
  const legacyHard=data.mode===2&&data.politics?.volunteers===undefined;
  data.politics={...newPolitics(data.mode),...data.politics};
  if(legacyHard){
    // Honour tickets already awarded in pre-career saves.
    data.politics.joined=data.politics.ticket===true;
    if(!data.politics.joined)data.party=0;
  }
  if(data.month>=49&&data.politics.ticket===null&&!data.decision)
    data.politics.ticket=!independent(data)&&data.party>=modes[data.mode].ticket;
  if(data.sites.every(jobs=>jobs.length===issues.length))return data;
  if(!data.sites.every(jobs=>jobs.length===4))return newTerm();
  const expanded=newTerm();
  data.sites.forEach((jobs,site)=>{
    const original=jobs.slice();
    const additions=expanded.sites[site].slice(4);
    // A migrated ward starts with the same proportion of maintained streets.
    additions.forEach((job,i)=>{
      const previous=original[i%4];
      job.life=previous.life;
      job.lasting=!!previous.life&&previous.lasting;
    });
    jobs.push(...additions);
  });
  return data;
}
const openIssue=job=>!job.life&&!job.closed;
const activeJobs=s=>s.sites.flat().filter(openIssue).length;
function streetScore(s,site){
  const condition=s.sites[site].map(job=>job.life?1:0);
  const priority=districts[site][3];
  const upkeep=condition.reduce((total,c)=>total+c,0);
  return upkeep*72/condition.length+condition[priority]*28;
}
function trackRecord(s,site){
  return s.month?Math.round(s.record[site]/s.month):0;
}
function neighbourhood(s,site){
  const delivery=.31*streetScore(s,site)+.28*trackRecord(s,site);
  return clamp(Math.round(27+delivery+s.trust+(s.integrity-60)/6+(s.politics.media-50)/10));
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
  const secondaryRisk=[10,5,5,15,7,8,12,6];
  const other=secondaryRisk.reduce((sum,weight,i)=>sum+(s.sites[site][i+4].life?0:weight),0);
  const local=storyScore(s,site);
  const modifier=s.sites[site][storyType(s,site)].life?max(0,local):local;
  return clamp(100+modifier-Math.round(.55*risk+.45*other)-(path.ignored?5:0)-(streetEvent(s,'rally',site)?5:0));
}
function election(s){
  return countVotes(s);
}
function logNews(s,message,topic=''){
  s.history.unshift({month:s.month,text:message,topic});

}
function canWork(s,job){
  return !s.busy&&!s.decision&&!needsManifesto(s)&&s.month<term&&openIssue(job);
}
function work(s,type,option){
  const job=s.sites[s.site][type];
  if(!canWork(s,job)||![0,1,2].includes(option))return false;
  if((type===3&&streetEvent(s,'delay'))||(job.banner&&option!==2))return false;
  const topic='file-'+s.site+'-'+type;
  const label=streetName(s.site,type)+' · ';
  if(option===2){
    job.closed=2;
    s.politics.paper++;
    remember(s,s.site,type);
    s.integrity=clamp(s.integrity-5);
    changeSupport(s,independent(s)?-3:3);
    logNews(s,label+'File closed. The inspector will return in two months.',topic);
  }else{
    const price=option?contractPrice(s,type):issues[type][4];
    if(s.cash<price||(option===1&&permitDelayed(s,type)))return false;
    monthRecord(s).crew={site:s.site,type,option,price};
    s.cash-=price;
    job.life=option?repairLife:5;
    job.lasting=option===1;
    job.repairs++;
    job.sign=false;
    if(option){
      s.politics.repairs++;
      if(independent(s))changeSupport(s,1);
    }
    job.banner=false;
    s.busy=true;
    logNews(s,label+issues[type][2+option]+' · ₹'+price+'L spent.',topic);
  }
  checkBadges(s);
  return true;
}
function decide(s,index){
  const motion=s.decision&&motionFor(s,s.decision.card);
  const choice=motion&&motion[2][index];
  if(!choice||s.cash+choice[1]<0)return false;
  const {site,card}=s.decision;
  politicalEffect(s,site,careerChoice(s,choice,card));
  const topic=choice[5]==='banner'?'file-'+site+'-1':choice[5]==='deal'||choice[5]==='short'?'contracts':'council';
  logNews(s,cast[motion[3]][0]+' · '+choice[0]+' · '+districts[site][0]+' · ₹'+choice[1]+'L'+(choice[5]?' · '+effects[choice[5]]:''),topic);
  s.decision=null;
  if(s.month>=49&&s.politics.ticket===null)s.politics.ticket=nomination(s).ticket;
  return true;
}
function advance(s){
  if(s.month>=term||s.decision||needsManifesto(s))return false;
  recordProgress(s);
  s.sites.forEach((_,site)=>s.record[site]+=streetScore(s,site));
  s.month++;
  s.busy=false;
  const rain=s.month%12>=9;
  s.sites.forEach((jobs,site)=>{
    jobs.forEach((job,type)=>{
      if(job.covered>0)job.covered--;
      if(job.closed){
        if(--job.closed===0){
          job.reported=true;
          s.trust=max(-18,s.trust-2);
          logNews(s,streetName(site,type)+' · '+residents[job.person][0]+' reopened the file. Trust −2.','file-'+site+'-'+type);
        }
      }else if(job.life){
        let wear=1;
        if(rain&&(type===3||(!jobs[3].life&&type===0)))wear+=site===2?2:1;
        if(site===4&&type===0&&s.month%3===0)wear++;
        const change=communityWear(s,site,type);
        if(change)logNews(s,streetName(site,type)+' · '+issues[type][0]+(change>0?' · Street obstruction added one point of wear.':' · Neighbours prevented one point of wear.'));
        job.life=max(0,job.life-wear-change);
        if(!job.life)logNews(s,streetName(site,type)+' · '+issues[type][0]+' reported again.','file-'+site+'-'+type);
      }
    });
  });
  if(s.month%3===0&&s.month<term)s.community.responses.fill(null);
  politicalMonth(s);
  if(s.month===term){recordRollover(s);return true;}
  s.cash+=modes[s.mode].grant;
  if(s.month%12===9)logNews(s,'Monsoon begins. Unprotected roads and drains wear faster through December.');
  const card=scheduledVote(s.month);
  if(card!==null)s.decision={card,site:s.site};
  recordRollover(s);
  return true;
}
