import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('sim.js',import.meta.url),'utf8');
const sim=runInNewContext(source+'\n({advance, decide, election, motions, newTerm, work, activeJobs, term, districts})');

const ward=sim.newTerm();
assert.equal(sim.activeJobs(ward),20);
assert.ok(sim.work(ward,1,1));
assert.equal(sim.work(ward,2,1),false,'only one crew per month');
sim.advance(ward);
assert.equal(sim.advance(ward),false,'political decision pending');
sim.decide(ward,2);
assert.ok(ward.sites[0][1].banner);
assert.equal(ward.sites[0][1].life,0);
sim.work(ward,1,2);
assert.equal(sim.activeJobs(ward),19);
assert.equal(ward.busy,false);
sim.advance(ward);
sim.advance(ward);
assert.equal(sim.activeJobs(ward),20);
assert.equal(ward.trust,-6);

function campaign(repair){
  const s=sim.newTerm();
  for(let month=0;month<sim.term;month++){
    if(s.decision){
      const options=sim.motions[s.decision.card][2];
      assert.ok(sim.decide(s,options.findIndex(option=>s.cash+option[1]>=0)));
    }
    s.site=month%s.sites.length;
    const jobs=s.sites[s.site];
    const priority=sim.districts[s.site][3];
    const next=jobs[priority].life?jobs.findIndex(job=>!job.life):priority;
    if(repair&&next>=0)sim.work(s,next,1);
    assert.ok(sim.advance(s));
    assert.ok(s.cash>=0);
  }
  assert.equal(sim.advance(s),false,'term finished');
  return sim.election(s);
}
assert.ok(campaign(true).win);
assert.equal(campaign(false).win,false,'council votes alone cannot win the election');
console.log('Complaint, crew, council and election checks passed.');
