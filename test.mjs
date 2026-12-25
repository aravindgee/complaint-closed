import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=['sim.js','politics.js','careers.js'].map(file=>readFileSync(new URL(file,import.meta.url),'utf8')).join('\n');
const sim=runInNewContext(source+'\n({advance, decide, election, motions, newTerm, work, activeJobs, term, districts, loadTerm, modes, safety, streetScore, fileNumber, localVoices, needsManifesto, publish, callContact, handleBanner, contractPrice, nextTerm, cast, streetEvent, repairLife, motionFor, nomination, volunteerAction, campaignReach, permitDelayed, endorsed, independent, careerChoice})');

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

function campaign(repair,mode){
  const s=sim.newTerm(mode);
  let votes=0;
  for(let month=0;month<sim.term;month++){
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
  assert.equal(sim.advance(s),false,'term finished');
  return sim.election(s);
}
for(const mode of [0,1,2]){
  const result=campaign(true,mode);
  assert.ok(result.win);
  assert.equal(result.ticket,mode!==2);
  assert.equal(campaign(false,mode).win,false,'council votes alone cannot win the election');
}
console.log('Shop, complaint, crew, council and election checks passed.');
