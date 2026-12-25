const statNames={approval:'Public approval',party:'Party support',volunteers:'Volunteers',integrity:'Integrity',media:'Media sentiment',goodwill:'Admin goodwill',trust:'Trust',poll:'Vote forecast',cash:'Budget',open:'Open files'};
const statNotes={
 approval:'Residents weigh working services, your monthly record, public trust, integrity and media coverage. Fix local priorities first. Low approval costs votes.',
 poll:'Local approval is adjusted for your campaign, manifesto and rivals. Turnout and population weight the result. You need more than 50%.',
 party:'Support from headquarters counts towards your nomination. Council votes can win favour or lose it. Low support risks your ticket.',
 volunteers:'Every 15 volunteers recover one campaign point. Lasting repairs and canvassing recruit volunteers. Paper closures drive them away.',
 integrity:'Publish accounts and reject suspect deals. Low integrity hurts approval and gives rivals a campaign argument.',
 media:'Coverage influences approval. Reports, honest interviews and street improvements help. Banners, audits and paper closures hurt.',
 goodwill:'Inspections and orderly handovers help. Below 35, lasting repairs cost ₹1L more. At 65, save ₹1L per job.',
 trust:'Paper closures that reopen cost two trust. Council decisions can restore it. Trust affects every neighbourhood.'
};
function entryAt(id){return state.history[state.history.length-id]}
function changeText(diff){
  return Object.entries(diff).filter(([k,n])=>statNames[k]&&n).map(([k,n])=>statNames[k]+' '+signed(n)).join(' · ');
}
function upcoming(){
  const rows=[];
  for(let m=state.month+1;m<=term;m++){
    const events=calendarEvents(state,m);
    if(events.length)rows.push([dateLabel(m),events.join(' · '),m-state.month]);
  }
  return rows;
}
function nextNotice(){
  const first=upcoming()[0];
  return first?first[0]+' · '+first[1]:'Final count complete';
}
function calendarPage(){
  show('Career · '+dateLabel(state.month),'Campaign calendar',taskEntry()+
    '<p class="note">October to December brings extra wear. Annual audits run after December’s work, before the next year begins.</p>'+
    upcoming().map(([date,label,n])=>'<div class="event"><small>'+date+' · in '+n+' mo</small>'+label+'</div>').join('')+main('career','Career dashboard'));
}
function yearTrack(year){
  return '<div class="years">'+yearPlans.map((plan,i)=>'<button data-action="year-'+i+'" '+(i===year?'aria-current="step"':'')+'><small>Year '+(i+1)+'</small><b>'+['Start','Deliver','Review','Support','Election'][i]+'</b></button>').join('')+'</div>';
}
function yearReport(year){
  const first=year*12,end=first+12,finished=state.month>=end;
  const start=state.months[first]?.start;
  const finish=finished?state.months[end]?.start:snapshot(state);
  const headline=yearPlans[year];
  let html=yearTrack(year)+'<p>'+headline[1]+'</p>';
  if(state.month>=first&&finish){
    html+='<div class="summary">'+yearObjective(state,year,finish)+'</div>';
    const rows=['approval','poll','working','open','integrity','media','goodwill'];
    html+=rows.map(k=>'<div class="split"><span>'+(statNames[k]||'Working services')+'</span><b>'+(start?start[k]+' → ':'')+finish[k]+'</b></div>').join('');
    if(!start)html+='<p class="note">This save predates the year’s opening snapshot.</p>';
    const audit=state.history.find(e=>e.month===end&&/Annual audit|blacklisted/.test(e.text));
    if(audit)html+='<p>'+safeText(audit.text)+'</p>';
  }else html+='<p class="note">'+(state.month<first?'Begins in '+(first-state.month)+' months.':'No archived report in this save.')+'</p>';
  show('Year '+(year+1)+' · '+(finished?'Performance report':'Campaign objective'),headline[0],html+main('career','Career dashboard'));
}
function statPage(key){
  const now=snapshot(state);
  const changes=[];
  for(const [month,report] of Object.entries(state.months).reverse()){
    for(const item of [...report.changes].reverse()){
      if(!item.delta[key])continue;
      const entry=entryAt(item.entry);
      const why=item.automatic?'Monthly review · '+(report.arrivals?'see the month’s public record':'ward record and turnout updated'):entry?.text||'Ward activity';
      changes.push(row('month-'+month,dateLabel(+month),safeText(why),signed(item.delta[key])));
    }
  }
  show('Career · '+dateLabel(state.month),statNames[key]+' · '+now[key]+(['poll','approval'].includes(key)?'%':''),
    '<p>'+statNotes[key]+'</p><h3>Recent changes</h3>'+(changes.slice(0,6).join('')||'<p class="note">No recorded changes yet.</p>')+main('career','Career dashboard'));
}
function risks(){
  const p=state.politics;
  const rows=[];
  const ranked=districts.map((_,i)=>i).sort((a,b)=>neighbourhood(state,a)-neighbourhood(state,b));
  const low=ranked[0];
  if(p.scandals)rows.push(row('politics','Audit risk',p.scandals+' disputed contracts · request an inspection',icon('right')));
  const rainy=state.month%12>=7;
  if(rainy&&fulfilled(state,3)<5)rows.push(row('sites','Monsoon risk',(5-fulfilled(state,3))+' drains need work',icon('right')));
  if(!independent(state)&&!nomination(state).ticket&&p.ticket===null)rows.push(row('politics','Ticket at risk','Improve support before nomination',icon('right')));
  const expiry=state.sites.flat().filter(job=>job.life&&job.life<=2).length;
  if(expiry)rows.push(row('layer-infrastructure','Repairs wearing out',expiry+' with two points or less across the ward',icon('right')));
  rows.push(row('site'+low,'Lowest approval · '+districts[low][0],neighbourhood(state,low)+'% · '+issues[districts[low][3]][0]+' is the local priority',icon('right')));
  return rows.slice(0,3).join('');
}
function career(){
  const s=state,p=s.politics,stats=snapshot(s),yr=min(4,Math.floor(s.month/12));
  const delta=key=>Math.round((stats[key]-monthRecord(s).start[key])*10)/10;
  const metrics=['approval',independent(s)?'volunteers':'party','integrity','media','goodwill','trust'];
  const bars=metrics.map(key=>{
    const value=stats[key],meter=key==='trust'?'<meter min="-18" max="10" value="'+value+'"></meter>':'<meter min="0" max="100" value="'+value+'"></meter>';
    return '<button class="gauge" data-action="stat-'+key+'"><span>'+statNames[key]+'</span>'+meter+'<b>'+value+'</b><small>'+(delta(key)?signed(delta(key)):'›')+'</small></button>';
  }).join('');
  const nominationLine=independent(s)?tiffinBadge()+' · Recognition '+p.outreach+'/3 · '+p.volunteers+' volunteers':
    p.ticket===null?'Ticket score '+nomination(s).score+' / '+modes[s.mode].ticket:p.ticket?'Party nomination secured':'Running independently';
  show('Ward councillor · Term '+p.terms+' · '+(term-s.month)+' months left',modes[s.mode].title,
    yearTrack(yr)+'<p class="note"><b>'+yearPlans[yr][0]+'</b> · '+yearPlans[yr][1]+'</p>'+
    '<button class="forecast" data-action="election"><span><small>'+(s.month===term?'Final result':'Projected vote')+'</small><strong>'+stats.poll+'%</strong></span><span>Win over 50%<br>Local results ›</span></button>'+
    (s.month===term?'':'<p class="note"><b>'+(stats.poll===50?'Tied at 50%. You need more than half to win':electionGap(stats.poll)+' the 50% line')+'.</b> Fix local priorities early. Voters reward working services, public trust and kept promises.</p>')+
    '<p class="note">'+nominationLine+'</p>'+taskEntry()+
    (p.pledges.length?row('manifesto','Manifesto',stats.kept+' of 5 promises on track',icon('right')):'')+
    '<div class="gauges"><small>Standing · changes this month</small>'+bars+'</div>'+
    row('calendar','Up next',nextNotice(),icon('right'))+
    row('people','Ward directory','Political contacts, officials and residents',icon('right'))+
    (s.month===term?main('election','Final results'):'<h3>Needs attention</h3>'+risks()));
}
function historyRows(entries){
  const block=document.createElement('section');
  for(const entry of entries){
    const line=document.createElement('p'),date=document.createElement('small');
    date.textContent=dateLabel(entry.month);
    if(entry.topic&&entry.topic!=='council'&&entry.topic!=='call'){
      const index=state.history.indexOf(entry);
      const original=state.history.slice(index+1).find(e=>e.topic===entry.topic);
      if(original){
        const note=document.createElement('span');
        note.className='note';
        note.textContent='Previously · '+dateLabel(original.month)+' · '+original.text;
        line.append(date,entry.text,note);
      }else line.append(date,entry.text);
    }else line.append(date,entry.text);
    line.className=state.politics.headlines.includes(entry)?'headline':'event';
    block.append(line);
  }
  return block.innerHTML;
}
function monthPage(m,recap=false){
  const record=state.months[m];
  const items=state.history.filter(e=>e.month===m);
  function breakdown(r,includeReview){
    return (r?.changes||[]).map(change=>{
      if(!includeReview&&change.automatic)return '';
      const text=changeText(change.delta);
      const title=change.automatic?(r.grant?'Monthly review · ₹'+r.grant+'L grant':'Monthly review'):entryAt(change.entry)?.text||'Ward activity';
      return text?'<div class="event"><b>'+safeText(title)+'</b><span class="note">'+text+'</span></div>':'';
    }).join('');
  }
  const earlier=recap&&m?breakdown(state.months[m-1],false):'';
  const current=breakdown(record,true);
  const logged=record?.changes.map(c=>entryAt(c.entry))||[];
  const other=historyRows(items.filter(e=>!logged.includes(e)));
  const details=(earlier?'<h3>'+dateLabel(m-1)+'</h3>'+earlier+'<h3>'+dateLabel(m)+'</h3>':'')+current+other;
  show('Journal · '+dateLabel(m),recap?'What changed?':'Monthly record',(details||'<p>No changes recorded yet.</p>')+
    (recap?main('briefing','Return to briefing'):main('news','Back to journal')));
}
function journal(filter='all'){
  const p=state.politics;
  const tabs=[['all','News'],['actions','Decisions'],['quarters','Quarters'],['accounts','Finances'],['awards','Awards']];
  const links='<div class="tabs">'+tabs.map(([id,title])=>'<button data-action="journal-'+id+'" aria-pressed="'+(filter===id)+'">'+title+'</button>').join('')+'</div>';
  let content='';
  if(filter==='awards')content='<h3>'+p.badges.length+' of 13 achievements</h3>'+p.badges.map(b=>'<p class="event">'+safeText(b)+'</p>').join('')+'<p class="note">Try three VIP routes or six consecutive months without potholes.</p>';
  else if(filter==='accounts')content=Object.entries(state.months).reverse().map(([month,r])=>row('month-'+month,dateLabel(+month),
    'Grant ₹'+(r.grant||0)+'L · Balance ₹'+r.start.cash+'L → ₹'+r.latest.cash+'L',icon('right'))).join('');
  else if(filter==='actions')content=historyRows(state.history);
  else if(filter==='quarters')content=Object.keys(state.months).reverse().filter(m=>+m>0&&+m%3===0).map(m=>{
    const report=quarterSummary(+m);
    return report?(+m%12===0||+m===quarterStart(state.month)?'<h3>Year '+Math.ceil(m/12)+'</h3>':'')+report:'';
  }).join('')||'<p class="note">Finish a full quarter to see your report here.</p>';
  else content=Object.keys(state.months).reverse().filter(m=>+m>0&&+m%12===0).map(m=>row('year-'+(m/12-1),'Year '+m/12+' report','Performance and audit',icon('right'))).join('')+historyRows(p.headlines);
  show('Journal · '+dateLabel(state.month),'The Madras Murmur',links+row('month-'+state.month,'This month','Changes and the decisions behind them',icon('right'))+
    (content||'<p class="note">New councillor inherits sixty complaints and one crew.</p>'));
}
function briefing(){
  const s=state,m=s.month,record=monthRecord(s),now=snapshot(s);
  if(m===term)return electionPage();
  const previous=s.months[m-1]?.start;
  const yr=Math.floor(m/12);
  const heading=m%12===0?yearPlans[yr][0]:pending()?'Decision due':'Monthly briefing';
  const headline=s.politics.headlines.find(e=>e.month===m);
  const metrics=[['Budget','cash','₹','L'],['Approval','approval','','%'],['Open files','open','','']];
  const summary=metrics.map(([title,key,prefix,suffix])=>'<div><small>'+title+'</small><b>'+prefix+now[key]+suffix+'</b>'+
    (previous?'<span>'+signed(now[key]-previous[key])+'</span>':'')+'</div>').join('');
  const news=s.history.filter(e=>e.month===m);
  const expired=news.filter(e=>e.text.includes('reported again.')||e.text.includes('reopened the file.'));
  const notice=calendarEvents(s,m).filter(t=>!t.includes('vote')&&!t.includes('manifesto')&&!t.includes('Annual audit'));
  const yearLink=m&&m%12===0?row('year-'+(yr-1),'Year '+yr+' report','See the audit and your results',icon('right')):'';
  const due=state.decision?motionFor(s,state.decision.card)[0]:pending();
  const action=pending()?main('next','Required · '+due):main('close','Back to the city');
  show('The Madras Murmur · '+dateLabel(m),heading,
    (m%12===0?'<p>'+yearPlans[yr][1]+'</p>':'')+
    (headline?'<p class="headline">'+safeText(headline.text)+'</p>':'')+
    '<div class="briefStats">'+summary+'</div>'+
    '<p class="note">'+(record.grant?'₹'+record.grant+'L grant received. ':'')+(previous?'Changes since last month’s opening.':'One repair crew for five neighbourhoods.')+'</p>'+
    (expired.length?row('inbox',expired.length+' files reopened',safeText(expired[0].text),icon('right')):'')+
    notice.map(n=>'<p class="note">'+n+'</p>').join('')+
    (s.politics.scandals?'<p class="note">Disputed contracts · '+s.politics.scandals+' at risk of audit</p>':'')+
    (m%12===8?'<p class="note">Monsoon next month. Check drains before the rain.</p>':'')+
    yearLink+action+row('recap-'+m,'What changed?',previous?'Last month’s decisions and this month’s review':'Budget, decisions and public record',icon('right'))+
    row('calendar','Coming up',nextNotice(),icon('right')));
}
function dashboardAction(action){
  const [part,value]=action.split('-');
  switch(part){
    case 'layer':return chooseLayer(value);
    case 'stat':return statPage(value);
    case 'year':return yearReport(+value);
    case 'recap':return monthPage(+value,true);
    case 'month':return monthPage(+value);
    case 'journal':return journal(value);
    case 'listen':visit(+value);return storyPage();
    default:return campaignAction(action);
  }
}
