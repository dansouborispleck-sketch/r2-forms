// Durée pas à pas (bonds de 5 minutes + frise), division décimale au centième, rappel des tâches précédentes.
const {chromium}=require('playwright');const D=require('./t19-drafts.json');
(async()=>{const b=await chromium.launch();const errs=[];
async function open(d){const p=await b.newPage({viewport:{width:420,height:900}});p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(d=>{window.claude={use:async n=>n==='sample'?{json:async()=>d,limits:async()=>({images:false})}:null}},d);
 await p.goto('file://'+__dirname+'/test.html');await p.fill('#extext',d.statement);await p.click('[data-act=read]');await p.waitForTimeout(400);
 await p.evaluate(()=>{T.S.max=3;T.render()});await p.click('[data-go="3"]');await p.waitForTimeout(200);return p}
const play=async(p,tag,shotAt)=>{for(let n=0;n<120;n++){if(n===shotAt){console.log(' frise en cours :',await p.$$eval('.frise .bv',a=>a.map(x=>x.textContent).join(' | ')));await p.screenshot({path:__dirname+'/vig/t19-frise.png',fullPage:true})}const s=await p.evaluate(()=>{const c=T.cur(0);if(c.m.done)return{end:1};if(c.ts.done)return{next:1};if(c.t.type==='duration'&&!c.ts.meth)return{meth:1};
  if(c.t.type==='calc'){if(c.ts.pose){const P=T.buildPose(c.ts.pose.op,c.ts.pose.nums),t=P.seq[c.ts.pose.k];return{pc:t.id,ans:t.ans,multi:!!t.multi}}const X=T.stepCtx(c.E,c.ti,c.C,c.ts);return c.ts.phase==='op'?{op:X.s.op}:{ri:X.r}}
  const P=T.plan(c.E,c.ti,c.C,c.ts.meth),q=P[c.ts.pi];return{q:q.q,kind:q.kind,f:q.fields?q.fields.map(f=>f.ans):null,opts:q.opts,ans:q.ans}});
 if(s.end)return;if(s.next){await p.click('[data-act=nexttask]');continue}if(s.meth){await p.click('[data-m="bonds"]');continue}
 if(s.op){await p.click(`[data-op="${s.op}"]`);continue}if(s.pc){await p.fill(`[data-pc="${s.pc}"]`,s.ans);if(s.multi&&await p.$(`[data-pc="${s.pc}"]`))await p.press(`[data-pc="${s.pc}"]`,'Enter');continue}
 if(s.ri!=null){await p.fill('#ri',String(s.ri));await p.click('[data-act=res]');continue}
 console.log(' '+tag+' Q:',s.q,'→',JSON.stringify(s.f||s.ans));
 if(s.kind==='pick'){await p.click(`[data-pick="${s.ans}"]`);continue}
 for(let i=0;i<s.f.length;i++)await p.fill('#pf'+i,String(s.f[i]));await p.click('[data-act=part]')}};
// 1. durée
let p=await open(D[0]);console.log('durée, frise :',await p.$$eval('.frise .fs',a=>a.length));
await play(p,'durée',6);console.log(' fin :',await p.evaluate(()=>T.S.m[0].msg));console.log(' frise :',await p.$$eval('.frise .bv',a=>a.map(x=>x.textContent).join(' | ')));
await p.screenshot({path:__dirname+'/vig/t19-duree.png',fullPage:true});await p.close();
// 2. 10 ÷ 3
p=await open(D[1]);await play(p,'ruban');console.log('ruban :',await p.$eval('.win',e=>e.textContent));await p.screenshot({path:__dirname+'/vig/t19-ruban.png',fullPage:true});await p.close();
// 3. deux tâches : rappel
p=await open(D[2]);const c=await p.evaluate(()=>T.cur(0).E.tasks.length);
await p.evaluate(()=>{const c=T.cur(0);c.ts.done=true;c.m.ti=1;T.render()});console.log('rappel :',await p.$eval('.prevs',e=>e.textContent));await p.close();
console.log('ERRS',errs);await b.close()})();
