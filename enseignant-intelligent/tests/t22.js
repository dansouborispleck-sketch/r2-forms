// Carnet de progrès : profil d'enfant, enregistrement des problèmes, savoir-faire, autonomie, message de la semaine, défi du mois.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:420,height:900}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/test.html');await p.waitForTimeout(300);
console.log('carte :',await p.$eval('.kidc',e=>e.innerText.replace(/\s+/g,' ').slice(0,120)));
await p.fill('#kname','Ama');await p.selectOption('#kgrade','CE2');await p.click('[data-act=pk_add]');
console.log('profil :',await p.evaluate(()=>JSON.stringify(T.PROG.kids)),await p.$eval('.kidc',e=>e.innerText.replace(/\s+/g,' ')));
const play=async pi=>{for(let n=0;n<200;n++){const s=await p.evaluate(pi=>{const m=T.S.m[pi];if(m.done)return{end:1};const ti=m.ti,E=pi?T.S.tr.ex:T.S.ex,c=T.cur(pi);if(c.ts.done)return{next:1};if(c.t.type==='duration'&&!c.ts.meth)return{meth:1};
  if(c.ts.pose){const P=T.buildPose(c.ts.pose.op,c.ts.pose.nums),t=P.seq[c.ts.pose.k];return{pc:t.id,ans:t.ans,multi:!!t.multi}}
  if(c.t.type==='calc'){const X=T.stepCtx(c.E,c.ti,c.C,c.ts);return c.ts.phase==='op'?{op:X.s.op}:{ri:X.r}}const P=T.plan(c.E,c.ti,c.C,c.ts.meth),q=P[c.ts.pi];return{f:q.fields.map(f=>f.ans)}},pi);
 if(s.end)return n;if(s.next){await p.click('[data-act=nexttask]');continue}if(s.meth){await p.click('[data-m="conv"]');continue}if(s.op){await p.click(`[data-op="${s.op}"]`);continue}
 if(s.pc){await p.fill(`[data-pc="${s.pc}"]`,s.ans);if(s.multi&&await p.$(`[data-pc="${s.pc}"]`))await p.press(`[data-pc="${s.pc}"]`,'Enter');continue}
 if(s.ri!=null){await p.fill('#ri',String(s.ri));await p.click('[data-act=res]');continue}for(let j=0;j<s.f.length;j++)await p.fill('#pf'+j,String(s.f[j]));await p.click('[data-act=part]')}return -1};
// 1. un exercice guidé puis son défi
const exi=await p.evaluate(()=>[...document.querySelectorAll('[data-ex]')].findIndex(x=>/monnaie au marché/i.test(x.textContent)));await p.click(`[data-ex="${exi}"]`);
await p.evaluate(()=>{T.S.max=5;T.go(3)});console.log('guidé :',await play(0),'actions');await p.evaluate(()=>T.go(5));console.log('défi :',await play(1),'actions');await p.evaluate(()=>T.render());
console.log('journal :',await p.evaluate(()=>JSON.stringify(T.PROG.log[T.PROG.cur])),'| réserve :',await p.evaluate(()=>(T.PROG.pool[T.PROG.cur]||[]).length));
// 2. un historique plus long (jours passés) pour voir les savoir-faire et la courbe
await p.evaluate(()=>{const L=T.PROG.log[T.PROG.cur],D=864e5,n=Date.now();for(let w=5;w>=1;w--)for(let i=0;i<3;i++)L.unshift({t:n-w*7*D-i*D,k:i?'defi':'guide',sks:['egal'],h:w>3?1:0,e:0});L.unshift({t:n-9*D,k:'defi',sks:['sub'],h:0,e:0},{t:n-40*D,k:'guide',sks:['duration'],h:2,e:3})});
await p.evaluate(()=>{T.go(0)});await p.click('[data-act=pk_open]');await p.waitForTimeout(200);
console.log('carnet :\n'+await p.$eval('#stage',e=>e.innerText.split('\n').filter(Boolean).slice(0,40).join('\n')));
await p.screenshot({path:__dirname+'/vig/t22-carnet.png',fullPage:true});
// 3. défi du mois
await p.click('[data-act=pk_exam]');await p.waitForTimeout(200);console.log('défi du mois :',await p.evaluate(()=>[T.S.step,T.S.exam&&T.S.exam.items.length,document.documentElement.classList.contains('exam')]),'| indice visible :',await p.evaluate(()=>{const b=document.querySelector('[data-act=ghint]');return!!(b&&b.offsetParent)}));
await p.screenshot({path:__dirname+'/vig/t22-defi.png',fullPage:true});const texts=[];
for(let k=0;k<5;k++){texts.push(await p.evaluate(()=>T.S.tr.text));const n=await play(1);if(k===1)await p.screenshot({path:__dirname+'/vig/t22-defi-fini.png',fullPage:true});await p.click('[data-act=pk_next]');await p.waitForTimeout(100)}
console.log('énoncés du défi :\n '+texts.join('\n '));
console.log('fin :',await p.evaluate(()=>[T.S.page,JSON.stringify(T.PROG.month)]),await p.$eval('.exr',e=>e.innerText));
console.log('message :',await p.evaluate(()=>T.weekMsg(T.kidNow())));
await p.screenshot({path:__dirname+'/vig/t22-score.png',fullPage:true});
// 4. effacer le profil
await p.click('[data-act=pk_del]');await p.click('[data-act=pk_del]');console.log('après effacement :',await p.evaluate(()=>JSON.stringify(T.PROG)));
console.log('ERRS',errs);await b.close()})();
