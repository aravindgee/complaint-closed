import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const path=f=>new URL(f,import.meta.url);
const read=f=>readFileSync(path(f),'utf8');
const hash=(s,encoding='base64')=>createHash('sha256').update(s).digest(encoding);
const lib=read('vendor/three.cjs');
if(hash(lib,'hex')!=='2980c5831824f46d79a39a93feb70dd851538ce5b5480a6463883b319022c51f')throw Error('Unexpected Three.js digest');
const code=['/*',read('vendor/Three-LICENSE.txt'),'*/','const THREE={};(function(exports){',lib,'})(THREE);',
"const $=id=>document.querySelector(id);",
"if(!$('#city').getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})){$('#error').hidden=false;throw Error('WebGL 2 is unavailable')}",
...['sim.js','politics.js','careers.js','community.js','progress.js','quarters.js','guidance.js','portraits.js','renderer.js','junction.js','layout.js','landmarks.js','shops.js','blocks.js','streets.js','traffic.js','pageantry.js','people.js','campaign.js','tutorial.js','mapLayers.js','dashboard.js','reports.js','planner.js','interface.js'].map(read)].join('\n');
const style=read('style.css');
const policy="default-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'; img-src data:; script-src 'sha256-"+hash(code)+"'; style-src 'sha256-"+hash(style)+"'";
if(/<\/script/i.test(code))throw Error('Unexpected script tag');
new Function(code);
const favicon='data:image/svg+xml;base64,'+Buffer.from(read('favicon.svg')).toString('base64');
const html=read('shell.html').replace('FAVICON',favicon).replace('POLICY',()=>policy).replace('STYLE',()=>style).replace('PROGRAM',()=>code);
writeFileSync(path('index.html'),html);
console.log('Built index.html',hash(html,'hex'));
