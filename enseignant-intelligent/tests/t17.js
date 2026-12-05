// Voix : une voix par personnage, lecture automatique à chaque étape, reprise au premier toucher quand la voix est bloquée ; effet manga.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:420,height:900},deviceScaleFactor:2});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__calls=[];window.__ng=false;const t={speak:async(s,o)=>{window.__calls.push({s:s.slice(0,40),voice:o&&o.voice,rate:o&&o.rate});if(window.__ng){window.__ng=false;throw{code:'no_gesture'}}window.__h&&window.__h({state:'speaking'});return{playedMs:1}},onState:h=>{window.__h=h;return()=>{}}};
 window.claude={use:async n=>n==='tts'?t:null}});
await p.goto('file://'+__dirname+'/test.html');await p.waitForTimeout(200);
const last=()=>p.evaluate(()=>window.__calls[window.__calls.length-1]);
await p.click('[data-ex="0"]');await p.click('[data-go="1"]');console.log('arrivée sur Histoire :',JSON.stringify(await last()));
for(let k=0;k<7;k++){const c=await p.$('[data-act=next]');if(!c)break;await c.click();const l=await p.evaluate(()=>{const L=T.storyOf(T.S.ex)[T.S.line];return L[1]});console.log(' ',l.padEnd(8),JSON.stringify(await last()),await p.evaluate(()=>[...document.querySelectorAll('.chr.talk')].map(x=>x.dataset.c).join()))}
await p.evaluate(()=>{T.S.line=3;T.render()});await p.evaluate(()=>window.__h({state:'speaking'}));
await p.screenshot({path:__dirname+'/vig/t17-manga.png',clip:{x:0,y:150,width:420,height:420}});
console.log('voix :',await p.evaluate(()=>['giver','kid0','kid1','lumi'].map(id=>id+'='+JSON.stringify(T.voxOf(id))).join(' ')));
// voix bloquée : la page parle sans clic (comme après la lecture par Claude)
const n0=await p.evaluate(()=>window.__calls.length);
await p.evaluate(()=>{window.__ng=true;T.go(2)});await p.waitForTimeout(50);
console.log('bloquée :',await p.evaluate(()=>({need:!!document.querySelector('.spk.need'),tip:!document.querySelector('#needtip').hidden,appels:window.__calls.length})));
await p.mouse.click(200,880);await p.waitForTimeout(50);
console.log('après un toucher :',JSON.stringify(await last()),'appels',await p.evaluate(()=>window.__calls.length)-n0,'need',await p.evaluate(()=>!!document.querySelector('.spk.need')));
console.log('ERRS',errs);await b.close()})();
