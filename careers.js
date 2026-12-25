// Card numbers 0–20 are shared across careers and older saves.
// The three additional votes happen in the same years for each career.
const careerVotes={7:21,19:22,31:23};
const careerMotions=[
  [
    ['The family business','Your aunt just registered a paving company. Her first client is sitting in your chair.',[
      ['Publish the bids',-2,2,-4,5,null,4,4],['Award the family contract',6,-2,5,-7,'deal',-6,-4],['Recuse yourself',0,1,-2,2,null,1]],0],
    ['An inherited invoice','Your father paid for a fountain in the last term. We found the receipt. Could you help us locate the fountain?',[
      ['Open the family files',0,2,-6,4,'review',5,2],['Build it before the cameras arrive',-6,-1,3,-3,'tv',-4],['Blame the last administration',0,-3,1,-4,'blame',-6]],6],
    ['Ribbon by the metre','Your family wants to open the same building from all four entrances. I have scissors for everyone.',[
      ['Host the family ceremony',-3,-1,7,0,'ribbon',-2],['Let the workers open it',0,3,-4,2,null,4,3],['Give every relative a plaque',-4,-2,5,-2,'credit',-3]],1]
  ],
  [
    ['A seat at the table','You want to be an MLA? The district committee would like to see how many people turn up on a Tuesday.',[
      ['Host a public hearing',-3,2,3,1,null,3,2],['Fill the street with chairs',0,-3,8,-2,'rally',-3,-3],['Stay on ward duty',0,2,-4,2,null,1,3]],0],
    ['The party whip','The caucus wants a unanimous vote for a road grant. The road stops at the party office.',[
      ['Extend the route',-3,2,2,1,'vip',1,1],['Follow the whip',3,-2,6,-3,null,-3,-2],['Publish a dissenting note',0,2,-5,3,null,4]],10],
    ['The shortlist','Your deputy booked the next interview slot. He has borrowed your speech and improved the bit about loyalty.',[
      ['Bring the ward records',0,1,-1,3,'review',3,2],['Give headquarters the credit',0,-2,7,-1,'credit',-2],['Hold a joint meeting',-2,2,3,1,null,1,2]],9]
  ],
  [
    ['A generous neighbour','The traders will pay for repairs. Their one small request is permanent parking on the footpath.',[
      ['Collect small donations instead',3,1,3,2,null,2],['Take the sponsor deal',9,-3,-5,-6,'banner',-4,-3],['Decline both offers',0,0,1,2,null,0,2]],9],
    ['Somebody else’s road','My posters went up before your asphalt dried. Who do you think the neighbourhood will thank?',[
      ['Publish dated receipts',-2,2,4,2,null,4,1],['Let the credit go',0,0,-2,0,'credit',-3],['Organise a peaceful protest',0,-1,3,1,'protest',2,-2]],2],
    ['The missing signature','Your drain permit is under a rival’s stack of birthday invitations. The clerk swears it was alphabetical.',[
      ['File a public appeal',-2,1,4,3,null,3,5],['Wait three months',0,-1,-1,1,'delay',-2],['Ask for a private favour',0,0,-4,-5,'deal',-2,4]],5]
  ]
];
const recruitmentVote=['An offer from Thalaivar','Your volunteers have done the hard part. Join us and take a party ticket, or keep your own symbol and face us at the polls.',[
  ['Stay independent',0,1,3,2,null,2],['Join the party',0,-5,0,-9,'join',-5,5]],10];
const independent=s=>s.mode===2&&!s.politics.joined;
const supportLabel=s=>independent(s)?'Volunteers':'Party';
const supportLevel=s=>independent(s)?s.politics.volunteers:s.party;
function changeSupport(s,by){
  if(independent(s))s.politics.volunteers=clamp(s.politics.volunteers+by);
  else s.party=clamp(s.party+by);
}
function motionFor(s,card){
  if(card>=motions.length)return careerMotions[s.mode][card-motions.length];
  if(card===12&&independent(s))return recruitmentVote;
  return motions[card];
}
// Shared card slots describe party favour. Volunteers judge the public
// outcome instead. Career-specific cards already specify their own changes.
function careerChoice(s,choice,card=null){
  if(!independent(s)||card===12||card>=motions.length)return choice;
  const result=choice.slice();
  result[3]=clamp(Math.round((choice[2]+choice[4])/2),-5,4);
  return result;
}
const supporters=['Parents’ association','Market traders','Canal volunteers','Night-shift union','Fishers’ forum'];
function endorsed(s,site){
  const jobs=s.sites[site];
  return !!jobs[districts[site][3]].life&&jobs.filter(job=>job.life).length>=3;
}
function campaignReach(s){
  const p=s.politics;
  return -12+Math.floor(p.volunteers/15)+p.outreach+districts.filter((_,i)=>endorsed(s,i)).length;
}
function permitDelayed(s,type){
  // Local endorsements and good relations both keep the permit desk open.
  return independent(s)&&s.politics.goodwill<50&&s.month%3===2&&
    type!==districts[s.site][3]&&!endorsed(s,s.site);
}
function fundraising(s){
  return 2+Math.floor(s.politics.volunteers/25);
}
function volunteerAction(s,action){
  const p=s.politics;
  if(!independent(s)||s.month>=term||s.decision||needsManifesto(s)||p.call===s.month)return false;
  if(action==='fund'){
    if(s.month<p.fundMonth+3)return false;
    const amount=fundraising(s);
    s.cash+=amount;
    p.fundMonth=s.month;
    logNews(s,'Small donors raised ₹'+amount+'L for the ward.');
  }else if(action==='canvass'){
    if(s.cash<1||(p.volunteers===100&&p.outreach===3))return false;
    s.cash--;
    changeSupport(s,4);
    p.outreach=min(3,p.outreach+1);
    logNews(s,'Door to door in '+districts[s.site][0]+' · ₹1L spent promoting the '+p.symbol+'.');
  }else return false;
  p.call=s.month;
  return true;
}
