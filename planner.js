function quarterSummary(m=state.month){
  if(!m||m%3||!state.months[m-3])return '';
  const then=state.months[m-3].start,now=state.months[m].start;
  // Older saves logged repair spending before crew assignments were recorded.
  const repairs=[m-3,m-2,m-1].filter(i=>state.months[i]?.crew||
    state.history.some(e=>e.month===i&&e.topic?.startsWith('file-')&&e.text.endsWith('L spent.'))).length;
  const reopened=state.history.filter(e=>e.month>m-3&&e.month<=m&&/reported again|reopened the file/.test(e.text)).length;
  return '<button class="quarterReport" data-action="review-'+m+'"><small>'+monthNames[(m-3)%12]+' – '+monthNames[(m-1)%12]+' report · '+repairs+(repairs===1?' repair · ':' repairs · ')+reopened+' reopened</small>'+
    '<span>Budget '+signed(now.cash-then.cash)+'L</span> <span>Approval '+signed(now.approval-then.approval)+'</span> <span>Forecast '+signed(Math.round(10*(now.poll-then.poll))/10)+'</span> <b>›</b></button>';
}
function quarterReview(end=quarterStart(state.month)){
  const entries=state.history.filter(e=>e.month>=end-3&&e.month<end);
  show('Journal · Year '+Math.ceil(end/12),monthNames[(end-3)%12]+' – '+monthNames[(end-1)%12]+' report',
    [end-3,end-2,end-1].map(m=>{
      const list=entries.filter(e=>e.month===m);
      return row('month-'+m,monthNames[m%12],list.map(e=>safeText(e.text)).reverse().join('<br>')||'No actions recorded',icon('right'));
    }).join('')+row('month-'+end,'Closing review','Wear, inspections and new grants',icon('right'))+
    (end%12===0?row('year-'+(end/12-1),'Annual report','Audit and results',icon('right')):'')+(state.month===term?main('election','Election results'):main('plan','Back to plan')));
}
function planner(message=''){
  const s=state,m=s.month;
  if(m===term)return electionPage();
  const start=quarterStart(m),end=start+3,rows=estimatePlan(s);
  const empty=rows.filter(r=>!r.job&&availableSlot(s,r.m)).length;
  const cost=rows.reduce((sum,r)=>sum+r.price,0);
  const dates=monthNames[start%12]+' – '+monthNames[(end-1)%12];
  const votes=rows.filter(r=>r.m>m&&scheduledVote(r.m)!==null).map(r=>monthNames[r.m%12]);
  const slots=rows.map(({m,job,price,problem})=>{
    const label=job?districts[job.site][0]:availableSlot(s,m)?'Choose a repair':'Crew already dispatched';
    const detail=job?issues[job.type][2+job.option]:'';
    return '<button class="slot" data-action="slot-'+m+'-'+(job?.site??s.site)+'" '+(availableSlot(s,m)?'':'disabled')+'>'+
      '<strong>'+monthNames[m%12]+'</strong><span>'+label+(detail?'<small>'+detail+'</small>':'')+
      (problem?'<em>'+problem+'</em>':'')+'</span><b>'+(job?'₹'+price+'L ›':availableSlot(s,m)?'＋':'✓')+'</b></button>';
  }).join('');
  const remaining=rows.at(-1).cash;
  const runLabel=m===start?'Run quarter':'Finish quarter';
  const warning=message||((start%12===9)?'Monsoon season. Check drains before sending the crew.':'');
  if(lesson){
    const action=empty?main('fill','Recommend remaining repairs')+
      '<button class="skip" data-action="run">Run with '+empty+' idle month'+(empty===1?'':'s')+'</button>':main('run',runLabel+' '+icon('right'));
    return show('First 90 days · '+(practice?'Practice':'Year 1'),dates+' plan',engineerAdvice(empty)+
      (message?'<p class="planWarning">'+message+'</p>':'')+
      '<div class="planLine"><b>₹'+s.cash+'L available</b><span>+ ₹'+modes[s.mode].grant+'L / month</span></div>'+
      slots+'<div class="planLine"><span>Repairs ₹'+cost+'L</span><b>Est. March balance ₹'+remaining+'L</b></div>'+
      (empty?'<p class="note">Pick a month to assign work yourself or ask Kayal to fill the remaining slots.</p>':'')+action);
  }
  const tip=wardTip(s);
  show('Year '+(1+Math.floor(m/12))+' · Quarter '+(1+Math.floor(m/3))+' of 20',dates+' plan',
    quarterSummary()+(warning?'<p class="planWarning">'+warning+'</p>':'')+
    '<div class="planLine"><b>₹'+s.cash+'L available</b><span>+ ₹'+modes[s.mode].grant+'L / month</span></div>'+
    slots+
    '<div class="planLine"><span>Repairs ₹'+cost+'L</span><b>Est. '+monthNames[(end-1)%12]+' balance ₹'+remaining+'L</b></div>'+
    (empty?'<button class="suggest" data-action="fill">Fill empty months</button>':'')+
    '<p class="note">'+(empty?'Empty months leave the crew idle. ':'Tap a month to change its repair. ')+
    (votes.length?'Pauses for votes in '+votes.join(' and ')+'. ':'')+'Costs can change after a vote.</p>'+
    (pending()?main('next',pending()):main('run',runLabel+'  →'))+
    (m%12===0&&m?row('year-'+(m/12-1),'Year '+m/12+' report','Audit and performance',icon('right')):'')+
    (!pending()&&rows.length>1?'<button class="skip" data-action="step">Run '+monthNames[m%12]+' only</button>':'')+
    (tip&&m%12!==0?row(tip[0],tip[1],'Optional',icon('right')):'')+
    row('briefing','Monthly briefing','Review deadlines and the public record',icon('right')));
}
function editSlot(m,site){
  const current=state.plan.jobs[m];
  const tabs=districts.map(([name],i)=>'<button data-action="slot-'+m+'-'+i+'" aria-pressed="'+(site===i)+'">'+name+'</button>').join('');
  const jobs=ranks(state,site).filter(type=>openIssue(state.sites[site][type])&&!state.sites[site][type].banner);
  const choices=jobs.map(type=>{
    const other=queuedMonth(state,site,type);
    const taken=other!==undefined&&other!==m;
    const options=[0,1].map(option=>{
      const job={site,type,option},why=planProblem(state,m,job);
      const label=option?'Lasting':'Quick';
      return '<button data-action="pick-'+[m,site,type,option].join('-')+'" '+(why?'disabled':'')+' aria-label="'+issues[type][2+option]+'">'+label+'<small>'+(why||'₹'+jobPrice(state,job)+'L')+'</small></button>';
    }).join('');
    return '<div class="pick"><span>'+issues[type][0]+'<small>'+(type===districts[site][3]?'Priority · ':'')+streetName(site,type)+'</small></span>'+
      (taken?'<b>In '+monthNames[other%12]+'</b>':options)+'</div>';
  }).join('');
  show('Quarter plan · '+dateLabel(m),'Choose a repair',
    '<button class="skip" data-action="plan">← Back to plan</button>'+
    (current?row('clear-'+m,'Clear this month',districts[current.site][0]+' · '+issues[current.type][2+current.option],'Remove'):'')+
    '<div class="areas">'+tabs+'</div><p class="note">Quick fixes last up to 5 months. Lasting repairs start at '+repairLife+' points.</p>'+
    (choices||'<p>No accessible open files here. Try another neighbourhood.</p>'));
}
function queueOptions(type){
  const s=state,m=queuedMonth(s,s.site,type);
  if(m!==undefined)return main('plan','Planned for '+monthNames[m%12]+' · Edit plan');
  const slot=planMonths(s).find(i=>!s.plan.jobs[i]&&availableSlot(s,i));
  if(slot===undefined)return main('plan','Review full plan');
  const name=monthNames[slot%12];
  return '<h3>Queue for '+name+'</h3>'+[1,0].map(option=>{
    const job={site:s.site,type,option},problem=planProblem(s,slot,job);
    return row('queue-'+type+'-'+option,issues[type][2+option],problem||(option?'Lasting repair':'Quick fix')+' · Review before spending','₹'+jobPrice(s,job)+'L',!!problem);
  }).join('');
}
function drivePlan(until){
  const result=runPlan(state,until);
  located=-1;
  render();
  if(state.month===term)return counting(0);
  if(result==='blocked')return planner('Plan paused. Change or clear the highlighted repair to continue.');
  if(pending())return nextTurn();
  planner();
}
function nextTurn(){
  if(state.month===term)return electionPage();
  if(needsManifesto(state))return manifesto();
  if(state.decision)return decision();
  planner();
}
function planAction(action){
  const [key,...params]=action.split('-');
  const [m,site,type,option]=params.map(Number);
  switch(key){
    case 'review':quarterReview(m);return true;
    case 'slot':editSlot(m,site);return true;
    case 'clear':delete state.plan.jobs[m];break;
    case 'pick':schedule(state,m,{site,type,option});break;
    case 'queue':{
      const slot=planMonths(state).find(i=>!state.plan.jobs[i]&&availableSlot(state,i));
      const [file,repair]=params.map(Number);
      schedule(state,slot,{site:state.site,type:file,option:repair});
      break;
    }
    case 'fill':{
      const before=Object.keys(state.plan.jobs).length;
      fillPlan(state);
      if(Object.keys(state.plan.jobs).length===before){
        planner('No extra repairs fit this budget and schedule. Try changing an existing job.');
        return true;
      }
      break;
    }
    case 'pause':state.plan.until=null;saveTerm();nextTurn();return true;
    default:return false;
  }
  tracker();
  saveTerm();
  planner();
  return true;
}
