// One story per neighbourhood per quarter. Each pair is the same pair of
// residents who can be heard on that complaint, even when their order flips.
const stories=[
  {title:'Three autos and a school run',help:true,
   voices:['We take turns warning riders about the bad stretch. I admit I used to race for that first fare.',
     'The auto stand sent us a map of the broken edges. Can the crew put those spots on its list?'],
   meet:'Share the drivers’ road log',fund:'Supply reflective markers',sign:'SLOW',
   fundedSign:'MARKERS',funded:'Reflective markers now warn riders about the broken road edge.',
   result:'The auto stand now flags road damage before the school run.'},
  {title:'Just one more basket',help:false,
   voices:['I put one basket outside my line. By lunch I’d put out six. Give us a loading time and I’ll keep them inside.',
     'I signed the petition against the stalls. That blue car on the footpath? My son was picking me up.'],
   meet:'Agree on loading hours',fund:'Mark vending and pickup bays',sign:'KEEP CLEAR',
   fundedSign:'PICKUP BAY',funded:'Traders shifted their displays back from the new loading and pickup bays.',
   result:'The traders moved their baskets back. Families agreed to collect passengers at the corner.'},
  {title:'Only two minutes, miss',help:false,
   voices:['I asked parents to stop double-parking. Yesterday it rained and I stopped right at the gate myself.',
     'Three parents walk the little ones across. The parked cars hide them from the bus driver.'],
   meet:'Start a walking school group',fund:'Mark a drop-off zone',sign:'SCHOOL WALK',
   fundedSign:'DROP OFF',funded:'Drivers now stop in the marked bay, leaving the school gate clear.',
   result:'Families now take turns walking children from the corner. Drivers can see the crossing.'},
  {title:'A tea strainer for the street',help:true,
   voices:['The tea stalls keep leaves out of the grille now. The silt below it still needs our crew.',
     'We used to sweep everything to the kerb. Now we collect the leaves in a bucket. I’m on my third bucket today.'],
   meet:'Organise a kerb cleanup rota',fund:'Deliver covered leaf bins',sign:'LEAVES HERE',
   fundedSign:'LEAF BINS',funded:'The stalls have covered bins for their tea leaves. The drain crew can get to the grille.',
   result:'Stall owners collect leaves separately and flag blocked grilles for the crew.'},
  {title:'Lights out, shutters open',help:true,
   voices:['We leave the shop lights on until the last bus. The electricity bill is starting to look like a second rent.',
     'I call the tailors when the bus is late. They wait with the last passenger.'],
   meet:'Set up a last-bus buddy system',fund:'Supply rechargeable lanterns',sign:'NIGHT WALK',
   fundedSign:'LANTERNS',funded:'The shops lend charged lanterns to passengers on the last bus.',
   result:'Neighbours share the late shift so nobody waits alone in the dark.'},
  {title:'After the cart has gone',help:false,
   voices:['I put my fruit waste out at nine. The cart comes at seven, before I open. The dogs know my timings too.',
     'We moved the rubbish from our shop to the next gate. That solved it for exactly one shop.'],
   meet:'Arrange a shared morning handoff',fund:'Add a timed market pickup',sign:'7 AM PICKUP',
   fundedSign:'COLLECTION',funded:'The market cart returns after opening time. No more fruit waste at the next gate.',
   result:'The early shopkeepers take everyone’s sorted waste to the morning cart.'},
  {title:'A queue in the shade',help:true,
   voices:['We used to crowd the bus door. Our class started a queue and we save the shady spot for whoever needs it.',
     'I missed a bus giving someone a hand. Now the regulars signal the driver to wait.'],
   meet:'Organise boarding volunteers',fund:'Paint a clear boarding lane',sign:'QUEUE HERE',
   fundedSign:'BOARD HERE',funded:'A painted lane gives people space to get on and off the bus.',
   result:'Regulars keep the boarding space clear and help passengers who need more time.'},
  {title:'The night watch',help:true,
   voices:['The cycle club checks the covers after rain. We send the exact location, then keep our hands off the lid.',
     'I used to grumble about their cones. Yesterday one saved my front wheel.'],
   meet:'Share a hazard reporting map',fund:'Provide reflective barriers',sign:'WATCH',
   fundedSign:'BARRIER',funded:'The cycle club received reflective barriers to mark hazards until crews arrive.',
   result:'Drivers and cyclists share hazard reports with the maintenance team.'},
  {title:'One small renovation',help:false,
   voices:['The new tiles at our flat look beautiful. The old ones have been sitting on the pavement since Friday.',
     'We’ve got three flats renovating and three separate piles. One truck could take the lot.'],
   meet:'Pool the builders’ collection slots',fund:'Book a rubble skip',sign:'SKIP BAY',
   fundedSign:'SKIP BAY',funded:'The builders have one skip instead of three piles on the pavement.',
   result:'The apartment blocks agreed on one collection point away from the walking route.'},
  {title:'Everyone’s shortcut',help:false,
   voices:['I asked for a ramp. The association bought a planter to stop bikes using the corner. Guess where they put it.',
     'I voted for that planter. Then I tried getting the pram around it. I’ve offered to move it.'],
   meet:'Walk the route with residents',fund:'Mark an accessible clear zone',sign:'CLEAR ZONE',
   fundedSign:'KEEP CLEAR',funded:'The new markings leave room to approach the kerb. The planters have moved.',
   result:'The association moved its planters. The kerb is clear for the ramp crew.'},
  {title:'The school-run speed record',help:false,
   voices:['The same parents asking me for a speed breaker overtake the school van. We have a very punctual problem.',
     'I used to hurry through here between appointments. Now I leave ten minutes earlier.'],
   meet:'Agree staggered arrival times',fund:'Install a speed reminder board',sign:'SLOW',
   fundedSign:'SLOW DOWN',funded:'A reminder board now faces drivers on the approach to the school.',
   result:'Families stagger the morning rush and clinic staff give themselves more time.'},
  {title:'Every bucket accounted for',help:true,
   voices:['The flats check their meters together. We found two leaking tanks before blaming the water main.',
     'I used to leave the tap running while I washed the rice. Now we measure each batch. We still need the pipe fixed.'],
   meet:'Start a shared leak register',fund:'Supply meter check kits',sign:'SAVE WATER',
   fundedSign:'METER KITS',funded:'Neighbours use their kits to spot leaks and report readings to the water crew.',
   result:'Residents report pressure drops and the canteen measures its daily use.'}
];
const storyOrder=[2,1,3,6,0,5,10,4,8,9,11,7];
function storyType(s,site=s.site){
  return quarterlyIssue(s.month,site);
}
function quarterlyIssue(month,site){
  const quarter=Math.floor(min(month,term-1)/3);
  return storyOrder[(site+quarter*districts.length)%storyOrder.length];
}
function storyScore(s,site){
  const type=storyType(s,site);
  const action=s.community.responses[site];
  return action==='fund'?6:action==='meet'?4:stories[type].help?2:-3;
}
function storyResult(story,action){
  return action==='fund'?story.funded:story.result;
}
function localMeeting(s,action){
  const c=s.community;
  if(s.month>=term||s.decision||needsManifesto(s)||c.responses[s.site])return false;
  if(action==='meet'){
    if(c.lastMeeting===s.month)return false;
    c.lastMeeting=s.month;
  }else if(action==='fund'){
    if(s.cash<2)return false;
    s.cash-=2;
  }else return false;
  c.responses[s.site]=action;
  const story=stories[storyType(s)];
  logNews(s,districts[s.site][0]+' · '+story[action]+(action==='fund'?' · ₹2L':'')+'. '+storyResult(story,action));
  return true;
}
// Only affect the relevant service, once at the end of the quarter.
// Residents can slow wear but never fix an open complaint by themselves.
function communityWear(s,site,type){
  if(s.month%3||type!==quarterlyIssue(s.month-1,site))return 0;
  return s.community.responses[site]||stories[type].help?-1:1;
}
