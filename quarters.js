// Jobs use absolute month numbers so a save can resume halfway through a quarter.
const quarterStart=m=>m-m%3;
const quarterEnd=m=>min(term,quarterStart(m)+3);
const planMonths=s=>Array.from({length:quarterEnd(s.month)-s.month},(_,i)=>s.month+i);
const jobPrice=(s,job)=>job.option?contractPrice(s,job.type):issues[job.type][4];
const availableSlot=(s,m)=>m!==s.month||!s.busy;
function queuedMonth(s,site,type){
  return planMonths(s).find(m=>s.plan.jobs[m]?.site===site&&s.plan.jobs[m].type===type);
}
function planProblem(s,m,job){
  const {site,type,option}=job;
  const file=s.sites[site][type];
  if(!availableSlot(s,m))return 'Crew already used';
  if(file.banner)return 'Cutout blocks the path';
  if(!openIssue(file))return 'File already closed';
  if(type===3&&s.politics.events.some(e=>e.site===site&&e.kind==='delay'&&e.end>m))return 'Drainage work frozen';
  if(option&&permitDelayed({...s,site,month:m},type))return 'Permit delayed';
  return '';
}
function schedule(s,m,job){
  if(!planMonths(s).includes(m)||!availableSlot(s,m))return false;
  const other=queuedMonth(s,job.site,job.type);
  if(other!==undefined&&other!==m||planProblem(s,m,job))return false;
  s.plan.jobs[m]=job;
  return true;
}
function estimatePlan(s){
  let cash=s.cash;
  return planMonths(s).map(m=>{
    if(m!==s.month)cash+=modes[s.mode].grant;
    const job=s.plan.jobs[m],price=job?jobPrice(s,job):0;
    cash-=price;
    const problem=job&&(planProblem(s,m,job)||(cash<0?'Budget short by ₹'+(-cash)+'L':''));
    return {m,job,price,cash,problem};
  });
}
function fillPlan(s){
  // Prefer outstanding local priorities, then rotate through the least served areas.
  for(const m of planMonths(s)){
    if(s.plan.jobs[m]||!availableSlot(s,m))continue;
    const balance=min(...estimatePlan(s).filter(r=>r.m>=m).map(r=>r.cash));
    const weight=i=>s.sites[i].filter(j=>j.life).length+Object.values(s.plan.jobs).filter(j=>j.site===i).length;
    const order=districts.map((_,i)=>i).sort((a,b)=>weight(a)-weight(b));
    const choices=order.flatMap(site=>ranks(s,site).map(type=>({site,type})));
    const priority=j=>Number(districts[j.site][3]===j.type);
    choices.sort((a,b)=>priority(b)-priority(a));
    for(const {site,type} of choices){
      const tryJob=option=>{
        const job={site,type,option};
        return jobPrice(s,job)<=balance&&schedule(s,m,job);
      };
      if(tryJob(1)||tryJob(0))break;
    }
  }
}
function runPlan(s,until=quarterEnd(s.month)){
  const plan=s.plan;
  plan.until=min(until,quarterEnd(s.month));
  while(s.month<plan.until){
    if(s.decision||needsManifesto(s))return 'decision';
    const job=plan.jobs[s.month];
    if(job){
      const view=s.site;
      s.site=job.site;
      const done=work(s,job.type,job.option);
      s.site=view;
      if(!done){
        plan.until=null;
        return 'blocked';
      }
      recordProgress(s);
      delete plan.jobs[s.month];
    }
    if(!advance(s))throw Error('Unexpected block during quarter');
  }
  plan.until=null;
  return 'complete';
}
