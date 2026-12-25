// Speaker, headline, pitch, then choices. Each choice carries its own consequences.
const cast=[
  ['Annan Arumugam','District heavyweight','My nephew has photographed forty road openings. How much more site experience do you need?'],
  ['Minister Manickam','Minister for public works','I can open the toilet in June. Until then, can the public adjust?'],
  ['Councillor Chandran','Opposition councillor','I voted against the project. Obviously I’ll be there for the opening.'],
  ['Flex Babu','Banner organiser','I charge by the square foot. Loyalty is a very large emotion.'],
  ['Contractor Kandasamy','Preferred contractor','My subcontractor has a subcontractor. Think of the employment.'],
  ['Commissioner Meenakshi','City commissioner','I keep two bags packed. One for inspections, one for transfers.'],
  ['RTI Ravi','Transparency activist','You lost the minutes? I got a copy last Tuesday.'],
  ['Breaking News Bharathi','Television anchor','Nine panellists. One missing manhole cover. Stay with us.'],
  ['Influencer Dinesh','Video blogger','The drone is waterproof. How deep is the road?'],
  ['PA Prakash','Personal assistant','I found the drainage plans in a file marked Miscellaneous, 1987.'],
  ['Thalaivar','Party leadership','I only call once. Put the phone on speaker so nobody can misquote the silence.']
];
// Keep the first fifteen card indices stable for votes saved in older terms.
// label, cash, trust, party, integrity, street effect, media, goodwill
const motions=[
 ['A birthday of some importance','Thalaivar turns 68. I’ve printed 68 flex banners. Shall I send the boys to measure the footpath? Try saying no before they find the ladder.',[
  ['Use designated sites',-3,-2,3,1,'flags',1],['Post a WhatsApp status',0,1,-12,2],['Approve all 68',0,-4,10,-4,'banner',-4,-3],['Hold a blood donation camp',-5,4,-3,5,null,4,2]],3],
 ['The ceremonial toilet','It’s ready. My diary is full for four months. Can you keep the key somewhere safe?',[
  ['Unlock it today',0,4,-5,2,null,2,4],['Wait for the ribbon',0,-4,7,-2,null,-4,-3],['Open now, inaugurate again later',-3,2,3,0,'ribbon',3]],1],
 ['The scenic motorcade','The emergency road grant covers my route. Why is the bus depot circled on your map?',[
  ['Take the long way round',3,3,-4,1,'vip',2,2],['Stick to the approved route',5,-2,5,0,'vip',-2],['Ask for the entire ward',-2,2,0,4,'roads',3,4]],1],
 ['A surprise inspection','Tuesday, 10.30 am. Even the tea stall has the surprise itinerary. He’s taking pre-orders.',[
  ['Clean up the whole ward',-4,3,3,1,'clean',2,5],['Ask what the surprise is',0,-1,-3,6,null,4,1],['Move the bins round the corner',0,-2,6,-6,'protest',-5,-5]],5],
 ['The tender recommendation','My nephew is moving from wedding photography into civil engineering. Kandasamy will show him the ropes.',[
  ['Run an open tender',-2,2,-3,5,null,2,6],['Commission an independent review',-3,1,2,3,'review',1,4],['Approve the family discount',7,-2,6,-9,'deal',-4,-8]],0],
 ['IS CHENNAI FINISHED?','One manhole cover has gone missing. You have twelve seconds before the next commercial.',[
  ['Replace it before we go live',-2,4,0,1,'cover',5,2],['Bring the engineering reports',0,1,-2,4,'tv',2,3],['Blame the previous council',0,-2,6,-3,'blame',-4],['Send a spokesperson',-1,0,2,0,'tv',1]],7],
 ['A bus shelter without a bus','The commuters have been waiting an hour. Perfect crowd for an inauguration, no?',[
  ['Wait with the commuters',0,3,-3,1,null,3],['Hire chairs and cut the ribbon',-3,0,7,0,'ribbon',2],['Pay for an extra bus',-5,5,1,0,'bus',4,3]],1],
 ['The missing minutes','Your committee to reduce paperwork wants 400 printed copies. I’d like the tender file too.',[
  ['Publish the whole file',0,1,-2,4,'review',4,4],['Print 400 copies',-3,0,6,0,null,-2,-3],['Set up a reading table',-2,3,1,1,null,2]],6],
 ['The transfer order','Our drainage engineer is being transferred. The replacement knows the ward from a campaign postcard.',[
  ['Train a replacement',-4,3,2,1,'transfer',0,5],['Appeal the order',0,2,-4,4,null,3,5],['Take the recommended engineer',0,-3,5,0,'transfer',-2,-8],['Supervise it with your commerce degree',0,-1,2,-2,'transfer',3,-6]],5],
 ['One crossing, four faces','I opposed this crossing so vigorously that I deserve equal billing. Where will my photograph go?',[
  ['Credit the workers',0,4,-5,3,null,3,4],['Give everyone a plaque',-5,-1,8,0,'credit',2],['Build a larger sign across it',0,-3,9,-4,'obstruct',-4,-3]],2],
 ['The audit file','Thirty-nine benches and one very comfortable wall. My invoice says forty. Shall we round up?',[
  ['Demand a refund',3,1,-5,4,null,2,3],['Pay for the wall',0,-3,5,-8,'deal',-4,-5],['Inspect every contract',-3,3,0,5,'review',4,6]],4],
 ['Festival shopping','Traders need stalls. Walkers need space. I have a tape measure and three sponsors.',[
  ['Mark out vending bays',-4,5,2,2,null,4,3],['Move the stalls',0,-2,-2,4,'protest',-4],['Give the kerb to sponsors',5,-4,5,-4,'banner',-3,-4]],3],
 ['A call from headquarters','It’s ticket day. Shall I send the campaign van? The organiser wants to test the loudspeakers outside a hospital.',[
  ['Switch to leaflets',-3,2,4,0,'flags',3],['Cancel the test',0,3,-4,2,null,3,2],['Approve the sound check',0,-5,7,-3,'rally',-6,-5]],10],
 ['The compliments desk','I have a headline for your campaign. All complaints disappear after desk stops accepting complaints.',[
  ['Keep both desks',-3,2,3,1,null,2,3],['Let residents chair the desk',0,3,-4,5,null,5,4],['Accept compliments only',0,-6,7,-7,'protest',-7,-5]],7],
 ['The final newsletter','The printer suggests “Every single complaint closed”. I have the original files. Are we sure?',[
  ['Print the actual numbers',0,1,-2,5,null,3,4],['Let residents write it',-3,4,1,2,null,5],['Print the claim',0,-3,6,-8,'tv',-7,-5]],9],
 ['Floods in high definition','Three TV crews. Ankle-deep water. Knee-high boots. Which side is your good side?',[
  ['Coordinate relief',-4,3,-1,3,'drains',4,5],['Walk the ward',0,2,-2,1,null,3],['Pose for the cameras',0,-3,6,-3,'tv',-5,-3],['Request a boat',-2,1,2,0,'tv',3]],8],
 ['The smallest subcontractor','I can finish a road this evening. The warranty expires at sunset. My cousin handles complaints.',[
  ['Take the quick contract',-1,0,4,-4,'short',-2,-4],['Buy an inspected repair',-6,2,-2,3,'warranty',3,5],['Stick with the ward crew',0,0,-1,2,null,0,2]],4],
 ['The district meeting','I need a stage, a microphone and the entire left lane. The right lane is still available to the public.',[
  ['Divert traffic for the rally',0,-3,8,-2,'rally',-3,-4],['Rent a hall',-4,1,4,1,null,2,2],['Hold an online meeting',0,1,-4,2,null,1]],0],
 ['A leak at headquarters','The minutes have reached my inbox. Your rival is on the other line. Would you like to go first?',[
  ['Release the contracts',0,1,-4,4,'review',6,3],['Challenge the leak',0,-1,4,-3,'tv',-5,-3],['Invite an independent audit',-3,2,-2,5,'review',4,5]],6],
 ['Election weather','Headquarters says no digging until polling day. Unfortunately the monsoon has declined to reschedule.',[
  ['Clear critical drains',-3,2,-2,2,'drains',3,4],['Postpone drainage work',0,-3,6,-3,'delay',-4,-5],['Announce a master plan',0,-1,3,-1,'tv',1,-2],['Clear drains across the ward',-8,4,-5,4,'allDrains',5,6]],9],
 ['Yesterday’s pothole, today’s reel','Chandran wants my footage for his campaign. I’ll happily film a follow-up if there’s a road to stand on.',[
  ['Show the repair register',0,1,-1,2,null,3,2],['Sponsor a drone tour',-3,0,4,-2,'tv',5],['Walk out of the interview',0,-2,3,-2,'protest',-4]],8]
];
const extraVotes={10:15,14:16,23:17,35:18,56:19,59:20};
const promises=['Smooth roads','Clear footpaths','Safe crossings','Working drains','Lit streets','Waste collection','Bus shelters','Covered manholes','Debris removal','Accessible ramps','Traffic calming','Reliable water'];
const parties=['People’s Progress Collective','Urban Renewal Front','Citizens’ Welfare Alliance','Tomorrow Movement','Independent Residents Forum'];
function newPolitics(mode){
  return {volunteers:15,joined:false,outreach:0,fundMonth:-3,symbol:'Tiffin Box',
    media:50,goodwill:modes[mode].goodwill,ticket:null,pledges:[],scandals:0,blacklisted:false,
    headlines:[],events:[],badges:[],failures:[],terms:1,previous:null,
    paper:0,repairs:0,routes:0,ribbons:0,transfers:0,controversies:0,smooth:0,call:-1};
}
const needsManifesto=s=>s.month>=49&&s.month<term&&!s.decision&&s.politics.pledges.length===0;
const fulfilled=(s,i)=>s.sites.filter(jobs=>jobs[i].life>0).length;
function publish(s,choices){
  if(!needsManifesto(s)||choices.length!==5||new Set(choices).size!==5||
      !choices.every(i=>Number.isInteger(i)&&promises[i]))return false;
  s.politics.pledges=choices.slice();
  logNews(s,'Manifesto published · '+choices.map(i=>promises[i]).join(', ')+'.');
  return true;
}
function nomination(s){
  if(independent(s))return {score:null,ticket:false};
  const p=s.politics;
  const popularity=Math.round(districts.reduce((sum,_,i)=>sum+neighbourhood(s,i),0)/5);
  const score=s.party+Math.round((popularity-50)/5+(s.integrity-60)/6)+
    (p.previous===null?0:p.previous>55?3:-2)-p.scandals*3;
  return {score,ticket:p.ticket??score>=modes[s.mode].ticket};
}
function contractPrice(s,type){
  return issues[type][5]+(s.politics.goodwill>=65?-1:s.politics.goodwill<35?1:0);
}
function rival(s,site){
  const p=s.politics;
  const old=p.failures.find(f=>f.site===site);
  const attacks=[
    ['Populist',parties[2],!s.sites[site][5].life?2:0,'Free refuse collection. We’ll even take the campaign leaflets.'],
    ['Technocrat',parties[3],trackRecord(s,site)<35?3:0,'Your street record is '+trackRecord(s,site)+'%. I brought the spreadsheet.'],
    ['Local strongman',parties[1],!s.sites[site][districts[site][3]].life?4:0,'They forgot our priority. We remember.'],
    ['Independent',parties[4],s.integrity<55||p.scandals?4:0,'Ask for the invoices before you vote.'],
    ['Celebrity','Dinesh Live',p.media<45?3:0,'My drone has seen more of this ward than the councillor.'],
    ['Your own deputy','Iniyan’s campaign',supportLevel(s)<45?3:0,'I know the ward. I wrote the speeches.']
  ];
  const [name,group,penalty,quote]=attacks[(site+p.terms-1)%attacks.length];
  const memory=old?'Year '+(Math.floor(old.month/12)+1)+' · '+issues[old.type][0]+' on '+streetName(site,old.type)+'.':'';
  return {name,group,quote,memory,loss:penalty+(old?1:0)};
}
function countVotes(s){
  const p=s.politics;
  const {ticket}=nomination(s);
  const kept=p.pledges.filter(i=>fulfilled(s,i)>=3).length;
  const campaign=independent(s)?campaignReach(s):ticket?0:-6;
  const pledgeScore=p.pledges.length?kept*2-5:0;
  const rows=districts.map((d,i)=>{
    const approval=neighbourhood(s,i);
    const turnout=clamp(52+Math.round(trackRecord(s,i)/4)+i*2);
    const opposition=rival(s,i);
    const votes=d[4]*10*turnout;
    const share=clamp(approval+pledgeScore+campaign-(s.month>=49?opposition.loss:0));
    return {approval,turnout,opposition,votes,share};
  });
  const total=rows.reduce((n,r)=>n+r.votes,0);
  const average=key=>rows.reduce((n,r)=>n+r[key]*r.votes,0)/total;
  const poll=Math.round(average('share')*10)/10;
  return {rows,ticket,poll,support:Math.round(average('approval')),kept,win:poll>50};
}
const effects={
 join:'Ticket guaranteed · volunteer campaign ends',
 banner:'Blocks footpath',flags:'Party flags',ribbon:'Inauguration',vip:'Repairs local road',roads:'Patches ward roads',
 clean:'Clears ward rubbish',protest:'Street protest',review:'Exposes suspect deals',deal:'Audit risk',cover:'Fixes manhole',
 tv:'TV crew',blame:'TV crew',bus:'Adds a shelter',transfer:'Engineer transferred',credit:'Rival banners',
 obstruct:'Blocks crossing',rally:'Traffic diversion',drains:'Clears local drain',short:'Road lasts 3 points',
 warranty:'Road warranty · 24 points',delay:'Drain work frozen for 3 months',allDrains:'Clears all drains'
};
const calls=[
 [3,'Put up birthday flexes',0,-4,8,-4,'banner',-3,-2],
 [4,'Hire a subcontractor',-1,0,2,-4,'short',-2,-4],
 [1,'Reopen the public toilet',-2,-1,3,0,'ribbon',2,-1],
 [0,'Prepare a VIP route',-5,0,3,-1,'vip',1,-2],
 [5,'Run a joint inspection',-3,0,-2,2,'review',1,5],
 [7,'Face the cameras',-2,0,-1,0,'tv',5,0]
];
function streetEvent(s,kind,site=s.site){
  return s.politics.events.some(e=>e.site===site&&e.kind===kind&&e.end>s.month);
}
function politicalEffect(s,site,choice){
  const [label,cash,trust,party,integrity,effect,media=0,goodwill=0]=choice;
  const p=s.politics;
  s.cash+=cash;
  s.trust=clamp(s.trust+trust,-18,10);
  changeSupport(s,party);
  if(effect==='join'){
    p.joined=true;
    p.ticket=true;
    s.party=50;
  }
  s.integrity=clamp(s.integrity+integrity);
  p.media=clamp(p.media+media);
  p.goodwill=clamp(p.goodwill+goodwill);
  function patch(at,type,life){
    const job=s.sites[at][type];
    if(job.life>=life||job.banner)return;
    Object.assign(job,{life,closed:0,lasting:life>6,repairs:job.repairs+1});
  }
  if(effect==='banner'){
    const path=s.sites[site][1];
    if(!path.banner)path.covered=path.life;
    Object.assign(path,{life:0,closed:0,banner:true});
  }
  if(effect==='obstruct')Object.assign(s.sites[site][2],{life:0,closed:0,sign:true});
  if(effect==='vip'){p.routes++;patch(site,0,8)}
  if(effect==='ribbon')p.ribbons++;
  if(effect==='transfer')p.transfers++;
  if(effect==='cover')patch(site,7,12);
  if(effect==='bus')patch(site,6,12);
  if(effect==='drains')patch(site,3,10);
  if(effect==='warranty'||effect==='short')patch(site,0,effect==='short'?3:24);
  if(['roads','clean','allDrains'].includes(effect))
    districts.forEach((_,i)=>patch(i,{roads:0,clean:5,allDrains:3}[effect],6));
  if(effect==='deal'||effect==='short')p.scandals++;
  if(effect==='review'&&p.scandals)audit(s);
  if(effect==='blame'&&p.terms>1)award(s,'The Previous Administration');
  const kind=effect==='blame'?'tv':effect;
  if(['protest','tv','rally','flags','vip','ribbon','credit','delay'].includes(kind)){
    p.events=p.events.filter(e=>e.site!==site||e.kind!==kind);
    p.events.push({kind,site,end:s.month+(kind==='delay'?3:2)});
    if(kind==='tv'||kind==='protest')p.controversies++;
  }
  checkBadges(s);
}
function callContact(s,i){
  const call=calls[i],p=s.politics;
  if(!call||p.call===s.month||s.decision||needsManifesto(s)||s.month>=term||s.cash+call[2]<0||
    (i===0&&s.sites[s.site][1].banner)||(i===1&&(p.blacklisted||s.sites[s.site][0].life)))return false;
  politicalEffect(s,s.site,careerChoice(s,call.slice(1)));
  p.call=s.month;
  logNews(s,cast[call[0]][0]+' · '+call[1]+' in '+districts[s.site][0]+' · ₹'+(-call[2])+'L.',i===0?'file-'+s.site+'-1':i===1?'contracts':'call');
  return true;
}
function handleBanner(s,action){
  const job=s.sites[s.site][1];
  if(!job.banner||job.closed||s.decision||s.month>=term||!['remove','move','ignore'].includes(action))return false;
  if(action==='move'&&s.cash<1)return false;
  if(action==='ignore'){
    if(job.ignored)return false;
    job.ignored=true;
  }else{
    if(action==='move')s.cash--;
    else changeSupport(s,independent(s)?2:-8);
    Object.assign(job,{banner:false,life:job.covered||0,covered:0,ignored:false});
  }
  logNews(s,'Flex Babu · '+({remove:independent(s)?'Cutout removed. Volunteers +2.':'Cutout removed. Party −8.',move:'Moved to private land for ₹1L.',ignore:'Banner stays. Safety −5.'})[action],'file-'+s.site+'-1');
  return true;
}
function award(s,title){
  if(!s.politics.badges.includes(title)){
    s.politics.badges.push(title);
    logNews(s,'Achievement · '+title);
  }
}
function checkBadges(s){
  const p=s.politics;
  if(p.routes>=3)award(s,'Annan Vararu');
  if(s.sites.some(j=>j[1].banner))award(s,'Flex Appeal');
  if(p.ribbons>=3)award(s,'Ribbon Economy');
  if(p.transfers>=5)award(s,'Transfer Certificate');
  if(p.paper>=100)award(s,'Complaint Closed');
  if(p.repairs>=100)award(s,'Actually Resolved');
  if(p.smooth>=6)award(s,'Swiss Chennai');
  if([1,2,9].every(i=>fulfilled(s,i)===5))award(s,'Walk of Fame');
  if(p.controversies>=10)award(s,'No Comments');
  if(s.month===term){
    const {win,ticket,kept}=election(s);
    if(win&&!ticket)award(s,'Independent Candidate');
    if(win&&s.integrity===100)award(s,'Public Servant');
    if(win&&kept===5)award(s,'Miracle of Democracy');
  }
}
function remember(s,site,type){
  if(!s.politics.failures.some(f=>f.site===site))s.politics.failures.push({site,type,month:s.month});
}
function audit(s){
  const p=s.politics;
  const loss=min(12,p.scandals*3);
  if(loss){
    p.media=clamp(p.media-loss);
    changeSupport(s,-loss);
    p.blacklisted=true;
    p.scandals=0;
    p.controversies++;
    logNews(s,'RTI Ravi publishes the bids. Kandasamy blacklisted. Media and '+supportLabel(s).toLowerCase()+' −'+loss+' each.','contracts');
  }else logNews(s,'Annual audit · No outstanding tender complaints.');
}
function politicalMonth(s){
  const p=s.politics;
  p.events=p.events.filter(e=>e.end>s.month);
  p.smooth=fulfilled(s,0)===5?p.smooth+1:0;
  if(s.month%12===0){
    audit(s);
    s.sites.forEach((jobs,site)=>{
      const type=jobs.findIndex(j=>!j.repairs&&!j.life);
      if(type>=0)remember(s,site,type);
    });
  }
  const bad=s.sites.findIndex(j=>j[1].banner);
  const paper=s.sites.flat().some(j=>j.closed);
  const headlines=[
    'Minister opens freshly renovated inauguration plaque',
    'Opposition walks out over lack of walkable footpaths',
    'Residents demand removal of last month’s requested speed breaker',
    'Panel probes delay in forming previous panel',
    'CCTV sought after man claims he walked entire footpath',
    'New road laid. Water department books first trench.',
    'Surprise inspection postponed until everyone is ready',
    'Rival camps agree on urgent need for a larger plaque'
  ];
  const headline=paper?'Ward achieves record closures. Residents request a site visit.':
    bad>=0?'Flex Babu takes over the footpath in '+districts[bad][0]:
    s.month%12===9?'Drains pass inspection. Rain requests a second opinion.':
    p.scandals?'RTI Ravi asks who signed the subcontract':
    headlines[(s.month+activeJobs(s))%headlines.length];
  p.headlines.unshift({month:s.month,text:headline});
  if(paper||bad>=0)p.media=clamp(p.media-1);
  checkBadges(s);
}
function nextTerm(s){
  const result=election(s);
  if(s.month!==term||!result.win)return s;
  const next=newTerm(s.mode);
  const p=s.politics;
  for(const key of ['badges','routes','ribbons','transfers','paper','repairs','controversies'])
    next.politics[key]=p[key];
  next.politics.terms=p.terms+1;
  next.politics.previous=result.poll;
  logNews(next,'Fresh term · You are now the previous administration.');
  return next;
}
