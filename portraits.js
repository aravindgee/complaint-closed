function svg(body,w=48,h=w){return '<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'}
const skins=['#f3bd91','#91553b','#d8925d','#55322c','#ffdbb7','#ae6749','#754135','#e0a072'];
const coats=['#cf5351','#21688c','#494481','#14806f','#9e436d','#d89031','#30645d','#72579c','#365179'];
const hairColours={black:'#201c26',brown:'#533129',auburn:'#ad4c2e',blonde:'#d49a58',silver:'#d3cdca',grey:'#645b61'};
function look(skin,coat,description){
 const [cut,colour,...details]=description.split(' ');
 return {skin:skins[skin],coat:coats[coat],style:cut,hair:hairColours[colour],details};
}
function portrait(id,mood=0){
 const {skin,coat,style,hair,details}=appearances[id];
 const has=detail=>details.includes(detail);
 const bg=['#f9cb7c','#9adad3','#ffc4b7','#b7c7fe','#bdda99'][coats.indexOf(coat)%5];
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const line=(d,c,w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 const curls=Array.from({length:7},(_,j)=>circle(16+j*8,23-10*Math.sin(j*pi/6),9,hair)).join('');
 const cuts={
  curls:curls,
  swept:path('M14 40Q4 11 32 11Q54 -3 63 19L66 39L57 27L28 23L20 31Z',hair),
  wave:path('M13 48Q1 16 24 10Q57 -3 68 28L65 48L56 28L47 22Q39 32 18 34Z',hair),
  beanie:path('M12 33Q12 12 40 6Q68 11 68 33Q36 23 12 33Z',coat)+line('M16 23Q40 8 61 21M23 27L46 12','#ffffff70',3),
  receding:path('M14 43Q5 24 23 15L19 34ZM66 43Q75 24 57 15L61 34Z',hair),
  bun:path('M12 49Q4 12 35 9Q69 4 68 44L59 34L56 24Q28 20 20 35Z',hair)+circle(52,11,11,hair),
  scarf:path('M10 43Q3 8 40 4Q77 8 70 43L61 44Q55 23 40 21Q23 24 19 44Z',coat),
  cap:path('M13 36Q11 9 40 12Q64 9 67 35L60 25Q42 16 20 26Z',hair)+path('M14 26Q18 5 42 7Q63 8 66 26Z',coat)+line('M12 26H69','#243953',4),
  bob:path('M14 43Q2 9 39 7Q72 6 66 44L56 26L54 32L31 23L20 28Z',hair),
  short:path('M13 37Q8 6 42 8Q70 10 66 37L60 35L55 25L24 23L19 38Z',hair)
 };
 const back=style==='scarf'?path('M8 74L10 30Q36 -19 70 30L73 72Z',coat):
 ['wave','bun','bob'].includes(style)?path('M9 65L10 30Q14 4 40 8Q69 7 70 35L75 64Z',hair):'';
 const face=has('beard')||style==='short'?'M15 36Q14 11 40 11Q66 11 65 36L61 56Q40 75 19 56Z':
 ['swept','cap','bob'].includes(style)?'M16 34Q15 10 40 10Q65 10 64 34L62 52L47 65H33L18 52Z':'M14 38Q14 10 40 10Q66 10 66 38Q66 64 40 64Q14 64 14 38';
 const glasses=has('square')?line('M18 36H36V43Q36 49 27 49Q18 49 18 43ZM44 36H62V43Q62 49 53 49Q44 49 44 43ZM36 39H44','#153044',2.25):
 has('round')?line('M36 40A9 9 0 1 1 36 39.9M62 40A9 9 0 1 1 62 39.9M36 40H44','#463335',2.2):'';
 const beard=has('beard')?path('M16 43Q24 56 29 49Q40 45 51 49Q57 55 64 43Q62 67 40 68Q17 64 16 43',hair):'';
 return svg(circle(40,40,40,bg)+back+path('M3 80Q4 59 40 57Q76 59 77 80Z',coat)+path('M25 59L40 78L55 59Z','#faf6e2')+
 path('M33 49V65L40 70L47 65V49',skin)+circle(15,42,6,skin)+circle(65,42,6,skin)+path(face,skin)+cuts[style]+beard+
 line('M22 33L33 '+(32-mood)+'M47 '+(32-mood)+'L58 33',hair,3)+circle(28,40,4,'#fff4e3')+circle(52,40,4,'#fff4e3')+circle(28,40,2.7,'#222032')+circle(52,40,2.7,'#222032')+glasses+
 line('M40 40L37 47H42','#86372188')+line('M33 54Q40 '+(55+6*mood)+' 47 54',beard?'#ffc7a0':'#722e2b',2.5)+
 (has('studs')?line('M12 47V51M68 47V51','#ffe483',3):'')+(has('moustache')?path('M40 50Q31 46 24 55L40 53L56 55Q49 46 40 50',hair):''),80);
}
