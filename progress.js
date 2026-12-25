// The calendar and the simulator share a single schedule. Month zero is January.
function scheduledVote(month){
  return careerVotes[month]??extraVotes[month]??(month%4===1?Math.floor(month/4):null);
}
const yearPlans=[
  ['Honeymoon period','Fix the priority issue in each neighbourhood.'],
  ['Delivery season','Keep at least 15 of the ward’s 60 services working.'],
  ['Midterm test','Reach 70 integrity and clear outstanding tender complaints.'],
  ['Political arithmetic','Build campaign support and reach 50% projected votes.'],
  ['Election fever','Publish five promises and keep them through counting day.']
];
function snapshot(s){
  const r=election(s);
  return {cash:s.cash,approval:r.support,poll:r.poll,party:s.party,integrity:s.integrity,
    trust:s.trust,media:s.politics.media,goodwill:s.politics.goodwill,volunteers:s.politics.volunteers,
    open:activeJobs(s),working:s.sites.flat().filter(j=>j.life).length,
    priorities:s.sites.filter((jobs,i)=>jobs[districts[i][3]].life).length,
    sites:r.rows.map(row=>row.approval),kept:r.kept,scandals:s.politics.scandals};
}
function calendarEvents(s,month){
  const items=[];
  if(month>term)return items;
  if(month===term)return ['Final audit and counting day'];
  if(month&&month%12===0)items.push('Annual audit · '+yearPlans[month/12][0]);
  if(month%12===9)items.push('Monsoon begins · extra road and drain wear');
  if(month===49)items.push(independent(s)?'Party offer and manifesto':'Ticket decision and manifesto');
  else if(scheduledVote(month)!==null)items.push('Council vote');
  if(month&&month%3===0)items.push('Street voices change');
  if(month>s.month){
    const due=s.sites.flat().filter(j=>j.closed===month-s.month).length;
    if(due)items.push(due+' paper closure'+(due===1?'':'s')+' due for inspection');
    for(const e of s.politics.events)if(e.end===month)items.push(districts[e.site][0]+' · '+effects[e.kind]+' ends');
  }
  return items;
}
function ranks(s,site){
  const jobs=s.sites[site];
  const weight=i=>(jobs[i].banner||jobs[i].sign?150:0)+(districts[site][3]===i?90:0)+
    (i===3&&s.month%12>=8?48:0)+(jobs[i].reported?9:0)+
    [24,28,35,17,10,5,5,15,7,8,12,6][i];
  return issues.map((_,i)=>i).sort((a,b)=>weight(b)-weight(a));
}
function monthRecord(s){
  s.months??={};
  return s.months[s.month]??={start:snapshot(s),changes:[],cursor:s.history.length};
}
// Store changes alongside the relevant action, including effects triggered
// by the clock. Historical saves start a new baseline at the point of loading.
function recordProgress(s){
  const log=monthRecord(s);
  const now=snapshot(s),before=log.latest||log.start;
  const changes={};
  for(const key of Object.keys(now)){
    if(typeof now[key]==='number'&&now[key]!==before[key])changes[key]=Math.round((now[key]-before[key])*10)/10;
  }
  if(Object.keys(changes).length){
    const newItems=s.history.slice(0,s.history.length-log.cursor);
    const action=newItems.findIndex(e=>!e.text.startsWith('Achievement ·'));
    log.changes.push({delta:changes,entry:action<0?null:s.history.length-action});
  }
  log.latest=now;
  log.cursor=s.history.length;
}
function recordRollover(s){
  // Record the grant and automatic wear separately from player decisions.
  const current=monthRecord(s);
  const previous=s.months[s.month-1];
  current.grant=s.month===term?0:modes[s.mode].grant;
  current.arrivals=s.history.length-previous.cursor;
  current.latest=current.start;
  current.changes.push({automatic:true,delta:Object.fromEntries(
    Object.entries(current.start).filter(([key,v])=>typeof v==='number'&&v!==previous.latest[key])
      .map(([key,v])=>[key,Math.round((v-previous.latest[key])*10)/10]))});
}
function yearObjective(s,year,stats){
  return [stats.priorities+' / 5 priorities',stats.working+' / 60 working',
    stats.integrity+' integrity · '+stats.scandals+' disputed',stats.poll+'% forecast',
    stats.kept+' / 5 promises kept'][year];
}
