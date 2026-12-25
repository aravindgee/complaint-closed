import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=['sim.js','politics.js','careers.js','community.js','progress.js','quarters.js','guidance.js','mapLayers.js'].map(file=>readFileSync(new URL(file,import.meta.url),'utf8')).join('\n');
const sim=runInNewContext(source+'\n({advance, decide, election, motions, newTerm, work, activeJobs, term, districts, loadTerm, modes, safety, streetScore, fileNumber, localVoices, needsManifesto, publish, callContact, handleBanner, contractPrice, nextTerm, cast, streetEvent, repairLife, motionFor, nomination, volunteerAction, campaignReach, permitDelayed, endorsed, independent, careerChoice, stories, storyType, localMeeting, storyScore, calendarEvents, recordProgress, scheduledVote, runPlan, fillPlan, estimatePlan, schedule, condition, riskBand, nextMove, wardTip, electionGap})');

const advised=sim.newTerm();
assert.equal(sim.nextMove(advised)[0],'plan');
assert.equal(sim.wardTip(advised)[0],'visitFile-0-2');
assert.equal(sim.electionGap(29),'21 pts below');
assert.equal(sim.electionGap(50),'Tied at 50%');
assert.equal(sim.electionGap(50.1),'0.1 pts above');
sim.fillPlan(advised);
assert.equal(sim.nextMove(advised)[0],'run');
advised.cash=0;
assert.equal(sim.nextMove(advised)[0],'slot-0-0');
advised.cash=44;
sim.runPlan(advised);
assert.equal(sim.nextMove(advised)[0],'next');
assert.equal(sim.wardTip(advised),null);
assert.ok(sim.decide(advised,2));
sim.runPlan(advised);
assert.equal(sim.wardTip(advised)[0],'visitFile-0-1');
assert.ok(sim.handleBanner(advised,'move'));
assert.equal(sim.wardTip(advised)[0],'story');
advised.month=6;
assert.equal(sim.wardTip(advised)[0],'politics');
advised.month=9;
assert.match(sim.wardTip(advised)[1],/Monsoon/);
advised.month=12;
assert.equal(sim.wardTip(advised)[0],'year-0');
advised.month=49;
assert.equal(sim.nextMove(advised)[0],'manifesto');
assert.ok(sim.publish(advised,[0,1,2,3,4]));
assert.equal(sim.wardTip(advised)[0],'manifesto');
advised.month=sim.term;
assert.equal(sim.nextMove(advised)[0],'election');

// Every combination of opening choice, council response and career can complete the quarter.
for(const mode of [0,1,2])for(const choice of [0,1,2])for(const vote of [0,1,2,3]){
  const s=sim.newTerm(mode);
  sim.recordProgress(s);
  if(choice===2)assert.ok(sim.work(s,2,2));
  else assert.ok(sim.schedule(s,0,{site:0,type:2,option:choice}));
  sim.recordProgress(s);
  sim.fillPlan(s);
  assert.equal(sim.runPlan(s),'decision');
  assert.ok(sim.decide(s,vote));
  sim.recordProgress(s);
  const resumed=sim.loadTerm(JSON.parse(JSON.stringify(s)));
  assert.equal(sim.runPlan(resumed),'complete');
  assert.equal(resumed.month,3);
  assert.equal(resumed.sites[0][2].life>0,choice!==2);
  assert.equal(resumed.sites[0][2].reported,choice===2);
  assert.equal(resumed.sites[0][1].banner,vote===2);
  assert.ok(resumed.cash>=0);
}

const mapped=sim.newTerm();
assert.deepEqual([0,1,5,6,30].map(life=>sim.condition({life})),['out','worn','worn','sound','sound']);
assert.equal(sim.riskBand(mapped,2),'high');
assert.equal(sim.riskBand(mapped,3),'medium');
assert.equal(sim.riskBand(mapped,5),'low');
const dryScore=sim.safety(mapped,0);
mapped.month=9;
assert.equal(sim.riskBand(mapped,3),'high');
assert.ok(sim.safety(mapped,0)<dryScore);

const shopSource=readFileSync(new URL('shops.js',import.meta.url),'utf8');
const {shopNames,shopPicker}=runInNewContext(shopSource+'\n({shopNames,shopPicker})',{rand:()=>.5});
const signs=new Set();
sim.districts.forEach((_,id)=>{
  const pickShop=shopPicker(id);
  const revisit=shopPicker(id);
  for(let i=0;i<shopNames[id].length;i++){
    const [name]=pickShop();
    assert.equal(name,revisit()[0]);
    assert.ok(shopNames[id].includes(name));
    assert.ok(!signs.has(name),'Repeated storefront '+name);
    signs.add(name);
  }
});
assert.ok(shopNames[0].includes('ANBU STORES'));

const tracked=sim.newTerm();
sim.recordProgress(tracked);
const opening=tracked.months[0];
const initialCash=tracked.cash;
assert.ok(sim.work(tracked,2,1));
sim.recordProgress(tracked);
sim.recordProgress(tracked);
assert.equal(opening.start.cash,initialCash);
assert.equal(opening.changes.length,1,'refresh does not duplicate a repair');
assert.equal(opening.changes[0].delta.cash,tracked.cash-initialCash);
assert.equal(opening.changes[0].delta.working,1);
assert.equal(tracked.history[tracked.history.length-opening.changes[0].entry].topic,'file-0-2');
assert.ok(sim.advance(tracked));
const feb=tracked.months[1];
assert.equal(feb.grant,sim.modes[tracked.mode].grant);
assert.equal(feb.changes[0].automatic,true);
assert.equal(feb.changes[0].delta.cash,feb.grant);
assert.equal(feb.start.cash,opening.latest.cash+feb.grant);
assert.match(sim.calendarEvents(tracked,9).join(),/Monsoon/);
assert.match(sim.calendarEvents(tracked,12).join(),/Annual audit/);
assert.match(sim.calendarEvents(sim.newTerm(2),49).join(),/Party offer/);
assert.match(sim.calendarEvents(tracked,60).join(),/counting day/);
delete tracked.months;
const olderTerm=sim.loadTerm(JSON.parse(JSON.stringify(tracked)));
sim.recordProgress(olderTerm);
assert.deepEqual(Object.keys(olderTerm.months),['1']);
assert.equal(olderTerm.months[1].changes.length,0);

const neighbourhood=sim.newTerm();
const heard=new Set();
for(let month=0;month<36;month+=3){
  neighbourhood.month=month;
  const active=sim.districts.map((_,i)=>sim.storyType(neighbourhood,i));
  assert.equal(new Set(active).size,5);
  const type=active[0];
  const story=sim.stories[type];
  assert.equal(story.voices.length,2);
  for(const person of sim.localVoices(0,type))heard.add(person);
}
assert.equal(heard.size,24);

const local=sim.newTerm();
const startingSafety=sim.safety(local,0);
const elsewhere=sim.safety(local,1);
assert.ok(sim.storyScore(local,0)<0);
assert.ok(sim.storyScore(local,2)>0);
assert.ok(sim.localMeeting(local,'meet'));
assert.ok(sim.safety(local,0)>startingSafety);
assert.equal(sim.safety(local,1),elsewhere);
assert.equal(sim.activeJobs(local),60);
assert.equal(sim.localMeeting(local,'fund'),false);
local.site=1;
assert.equal(sim.localMeeting(local,'meet'),false);
local.cash=1;
assert.equal(sim.localMeeting(local,'fund'),false);
local.cash=2;
assert.ok(sim.localMeeting(local,'fund'));
assert.equal(local.cash,0);
assert.equal(local.busy,false);
const reloaded=sim.loadTerm(JSON.parse(JSON.stringify(local)));
assert.deepEqual(Array.from(reloaded.community.responses),['meet','fund',null,null,null]);
delete reloaded.community;
assert.ok(sim.loadTerm(reloaded).community);

for(const action of ['meet','fund',null]){
  const s=sim.newTerm();
  if(action)assert.ok(sim.localMeeting(s,action));
  assert.ok(sim.work(s,2,1));
  s.sites[2][3].life=30;
  sim.advance(s);
  assert.equal(sim.localMeeting(s,'fund'),false);
  sim.decide(s,1);
  sim.advance(s);
  sim.advance(s);
  assert.equal(s.sites[0][2].life,action?28:26);
  assert.equal(s.sites[2][3].life,28,'residents help even without player intervention');
  assert.ok(s.community.responses.every(r=>r===null));
  assert.ok(sim.localMeeting(s,'meet'));
}

const ward=sim.newTerm();
assert.equal(sim.activeJobs(ward),60);
const numbers=ward.sites.flatMap((jobs,site)=>jobs.map((_,index)=>sim.fileNumber(site,index)));
assert.equal(new Set(numbers).size,60);
ward.sites.forEach((jobs,site)=>{
  const cast=jobs.flatMap((job,type)=>sim.localVoices(site,type));
  assert.equal(new Set(cast).size,24);
});
assert.ok(sim.work(ward,1,1));
assert.equal(sim.work(ward,2,1),false,'only one crew per month');
sim.advance(ward);
assert.equal(sim.advance(ward),false,'political decision pending');
sim.decide(ward,2);
assert.ok(ward.sites[0][1].banner);
assert.equal(ward.sites[0][1].life,0);
sim.work(ward,1,2);
assert.equal(sim.activeJobs(ward),59);
assert.equal(ward.busy,false);
sim.advance(ward);
sim.advance(ward);
assert.equal(sim.activeJobs(ward),60);
assert.equal(ward.trust,-6);

const legacy=sim.newTerm();
legacy.sites=legacy.sites.map(jobs=>jobs.slice(0,4));
legacy.sites[0][2].life=14;
delete legacy.mode;
const expanded=sim.loadTerm(legacy);
assert.equal(expanded.mode,1);
assert.equal(expanded.sites[0][2].life,14);
assert.equal(expanded.sites[0].length,12);
assert.equal(sim.streetScore(expanded,0),46);
for(const [index,mode] of sim.modes.entries()){
  const s=sim.newTerm(index);
  for(let i=0;i<12;i++){
    s.busy=false;
    s.cash=mode.cash;
    const safety=sim.safety(s,0);
    assert.ok(sim.work(s,i,1));
    assert.equal(s.sites[0][i].life,sim.repairLife);
    assert.ok(sim.safety(s,0)>safety);
  }
  assert.equal(sim.streetScore(s,0),100);
  assert.equal(sim.safety(s,0),100);
  const before=s.cash;
  sim.advance(s);
  assert.equal(s.cash,before+mode.grant);
}

// Independent campaigns never take the party shortcut until the offer is accepted.
assert.equal(sim.repairLife,30);
const ind=sim.newTerm(2);
assert.equal(sim.nomination(ind).ticket,false);
const reach=sim.campaignReach(ind);
assert.ok(sim.volunteerAction(ind,'canvass'));
assert.ok(sim.campaignReach(ind)>reach);
assert.equal(sim.callContact(ind,1),false);
assert.equal(sim.volunteerAction(ind,'fund'),false);
sim.advance(ind);
assert.equal(sim.volunteerAction(ind,'fund'),false);
assert.ok(sim.decide(ind,3));
const cash=ind.cash;
assert.ok(sim.volunteerAction(ind,'fund'));
assert.ok(ind.cash>cash);
sim.advance(ind);
assert.equal(sim.volunteerAction(ind,'fund'),false);
assert.equal(sim.permitDelayed(ind,2),false,'priority permits are exempt');
assert.ok(sim.permitDelayed(ind,5));
assert.equal(sim.work(ind,5,1),false);
assert.ok(sim.work(ind,5,0));
ind.sites[0][2].life=10;
ind.sites[0][0].life=10;
assert.ok(sim.endorsed(ind,0));
assert.equal(sim.permitDelayed(ind,4),false);
ind.sites[0][0].life=0;
assert.equal(sim.endorsed(ind,0),false);
ind.politics.goodwill=50;
assert.equal(sim.permitDelayed(ind,4),false);
assert.equal(ind.party,0);
assert.equal(sim.volunteerAction(ward,'fund'),false);
const prior=sim.newTerm(2);
delete prior.politics.volunteers;
prior.sites[0][1].life=22;
assert.equal(sim.loadTerm(prior).sites[0][1].life,22);
assert.ok(sim.independent(prior));
prior.politics.ticket=true;
prior.month=50;
delete prior.politics.volunteers;
assert.equal(sim.independent(sim.loadTerm(prior)),false);

for(const join of [false,true]){
  const s=sim.newTerm(2);
  s.month=49;
  s.decision={card:12,site:0};
  assert.ok(sim.decide(s,Number(join)));
  const saved=sim.loadTerm(JSON.parse(JSON.stringify(s)));
  assert.equal(sim.nomination(saved).ticket,join);
  assert.equal(sim.independent(saved),!join);
  assert.ok(sim.needsManifesto(saved));
  assert.equal(sim.advance(saved),false);
  assert.equal(sim.publish(saved,[0,0,1,2,3]),false);
  assert.ok(sim.publish(saved,[0,1,2,3,4]));
  assert.equal(sim.volunteerAction(saved,'canvass'),!join);
}

// A queued quarter must follow the same budget, wear, votes and history as manual play.
for(const mode of [0,1,2]){
  const s=sim.newTerm(mode);
  const manual=sim.newTerm(mode);
  sim.recordProgress(s);
  sim.recordProgress(manual);
  const first={site:0,type:2,option:1};
  assert.ok(sim.schedule(s,0,first));
  assert.equal(sim.schedule(s,1,first),false);
  assert.equal(sim.schedule(s,3,first),false);
  sim.fillPlan(s);
  assert.equal(s.plan.jobs[0],first);
  assert.equal(Object.keys(s.plan.jobs).length,3);
  const jobs=Object.values(s.plan.jobs);
  const finalCash=sim.estimatePlan(s)[2].cash;
  assert.equal(sim.runPlan(s),'decision');
  assert.equal(s.month,1);
  assert.equal(s.plan.until,3);
  const loaded=sim.loadTerm(JSON.parse(JSON.stringify(s)));
  assert.ok(sim.decide(loaded,3));
  sim.recordProgress(loaded);
  assert.equal(sim.runPlan(loaded,loaded.plan.until),'complete');
  assert.equal(loaded.month,3);
  assert.equal(loaded.cash,finalCash-5+sim.modes[mode].grant);
  for(const job of jobs){
    if(manual.decision){assert.ok(sim.decide(manual,3));sim.recordProgress(manual)}
    manual.site=job.site;
    assert.ok(sim.work(manual,job.type,job.option));
    manual.site=0;
    assert.ok(sim.advance(manual));
  }
  assert.deepEqual(JSON.parse(JSON.stringify(loaded)),JSON.parse(JSON.stringify(manual)));
}

const blocked=sim.newTerm();
assert.ok(sim.schedule(blocked,1,{site:0,type:1,option:1}));
assert.equal(sim.runPlan(blocked),'decision');
assert.ok(sim.decide(blocked,2)); // Flex Babu blocks the scheduled footpath.
const balance=blocked.cash;
assert.equal(sim.runPlan(blocked),'blocked');
assert.equal(blocked.month,1);
assert.equal(blocked.cash,balance);
assert.ok(blocked.plan.jobs[1]);
delete blocked.plan.jobs[1];
blocked.cash=0;
assert.ok(sim.schedule(blocked,1,{site:2,type:2,option:1}));
assert.equal(sim.runPlan(blocked),'blocked');
assert.equal(blocked.cash,0);
delete blocked.plan;
const midQuarter=sim.loadTerm(blocked);
assert.equal(sim.runPlan(midQuarter,2),'complete');
assert.equal(midQuarter.month,2);
assert.equal(sim.runPlan(midQuarter),'complete');
assert.equal(midQuarter.month,3);

for(const mode of [0,1,2]){
  const s=sim.newTerm(mode);
  let votes=0;
  for(let q=0;q<20;q++){
    assert.equal(s.month,q*3);
    sim.fillPlan(s);
    for(let i=0;i<8;i++){
      if(s.decision){
        const options=sim.motionFor(s,s.decision.card)[2];
        assert.ok(sim.decide(s,options.findIndex(choice=>choice[1]>=0)));
        votes++;
      }
      if(sim.needsManifesto(s))assert.ok(sim.publish(s,[0,1,2,3,4]));
      const status=sim.runPlan(s);
      if(status==='complete')break;
      if(status==='blocked'){
        delete s.plan.jobs[s.month];
        sim.fillPlan(s);
      }
    }
    assert.equal(s.month,(q+1)*3);
    assert.equal(Object.keys(s.plan.jobs).length,0);
    assert.ok(s.cash>=0);
  }
  assert.equal(votes,24);
  assert.equal(s.politics.pledges.length,5);
  assert.equal(Object.keys(s.months).length,61);
}

function campaign(repair,mode){
  const s=sim.newTerm(mode);
  let votes=0;
  for(let month=0;month<sim.term;month++){
    assert.equal(s.decision?.card??null,sim.scheduledVote(month));
    if(s.decision){
      votes++;
      const options=sim.motionFor(s,s.decision.card)[2];
      assert.ok(options.some(choice=>choice[1]>=0),'every vote must work at zero cash');
      assert.ok(sim.decide(s,options.findIndex(option=>s.cash+option[1]>=0)));
    }
    if(sim.needsManifesto(s))assert.ok(sim.publish(s,[0,1,2,3,4]));
    s.site=month%s.sites.length;
    const jobs=s.sites[s.site];
    const priority=sim.districts[s.site][3];
    const next=jobs[priority].life?jobs.findIndex(job=>!job.life):priority;
    if(repair&&next>=0)sim.work(s,next,1);
    assert.ok(sim.advance(s));
    assert.ok(s.cash>=0);
  }
  assert.equal(votes,24);
  assert.equal(Object.keys(s.months).length,sim.term+1);
  assert.equal(s.months[sim.term].grant,0);
  assert.equal(s.months[sim.term].start.poll,sim.election(s).poll);
  assert.equal(sim.advance(s),false,'term finished');
  return sim.election(s);
}
for(const mode of [0,1,2]){
  const result=campaign(true,mode);
  assert.ok(result.win);
  assert.equal(result.ticket,mode!==2);
  assert.equal(campaign(false,mode).win,false,'council votes alone cannot win the election');
}
console.log('Opening, guidance, map, shop, resident, complaint, crew, council, calendar, quarter, progress and election checks passed.');
