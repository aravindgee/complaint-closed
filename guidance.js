const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function electionGap(poll){
  const gap=Math.round(Math.abs(poll-50)*10)/10;
  return !gap?'Tied at 50%':gap+' pt'+(gap===1?'':'s')+(poll>50?' above':' below');
}
function nextMove(s){
  const m=s.month;
  if(m===term)return ['election','Counting day','The ward has voted.','See the result'];
  if(s.decision)return ['next','Council vote',motionFor(s,s.decision.card)[0],'Cast your vote'];
  if(needsManifesto(s))return ['manifesto','Make five promises','Keep each service working in at least three areas.','Choose promises'];
  const rows=estimatePlan(s);
  const problem=rows.find(r=>r.problem);
  if(problem){
    const {m,job}=problem;
    return ['slot-'+m+'-'+job.site,'Change '+monthNames[m%12]+'’s job',problem.problem+' · '+districts[job.site][0],'Review repair'];
  }
  const empty=rows.filter(r=>!r.job&&availableSlot(s,r.m)).length;
  const range=monthNames[m%12]+(rows.length>1?' – '+monthNames[(quarterEnd(m)-1)%12]:'');
  if(!empty){
    const queued=rows.filter(r=>r.job);
    const cost=rows.reduce((sum,r)=>sum+r.price,0);
    return ['run',range+' ready',queued.length?queued.length+' planned · ₹'+cost+'L in repairs':'This month’s crew has finished.','Run '+range];
  }
  const hint=empty+' repair slot'+(empty===1?'':'s')+' available';
  return ['plan','Plan '+range,hint,empty===rows.length?'Choose repairs':'Finish your plan'];
}
function wardTip(s){
  const m=s.month;
  if(m===term||s.decision||needsManifesto(s))return null;
  const banner=s.sites.findIndex(jobs=>jobs[1].banner&&!jobs[1].ignored);
  if(banner>=0)return ['visitFile-'+banner+'-1','Cutout blocks '+districts[banner][0]+'’s footpath'];
  if(m>=48){
    if(!s.politics.pledges.length)return ['career','Check your ballot position before the ticket vote'];
    const atRisk=s.politics.pledges.find(i=>fulfilled(s,i)<3);
    if(atRisk!==undefined)return ['manifesto',promises[atRisk]+' · '+fulfilled(s,atRisk)+'/3 areas covered'];
    return ['manifesto','Keep all five promises through counting day'];
  }
  if(m%12>=8){
    const wet=s.sites.findIndex((jobs,i)=>!jobs[3].life&&queuedMonth(s,i,3)===undefined);
    if(wet>=0)return ['visitFile-'+wet+'-3',(m%12===8?'Rain soon':'Monsoon')+' · Check '+districts[wet][0]+'’s drains'];
  }
  if(m&&m%12===0)return ['year-'+(m/12-1),'Year '+m/12+' audit · See your report'];
  if(m>=3&&m<6&&!s.community.responses[s.site])return ['story','Hear residents and hold a ward meeting'];
  if(m>=6&&m<9&&s.politics.call!==m)return ['politics','Try a political call without using the crew'];
  for(let k=0;k<districts.length;k++){
    const i=(s.site+k)%districts.length,type=districts[i][3];
    if(openIssue(s.sites[i][type])&&queuedMonth(s,i,type)===undefined)
      return ['visitFile-'+i+'-'+type,districts[i][0]+' · '+issues[type][0]];
  }
  return ['inbox','Check your inbox for local priorities'];
}
