// Groupement et calcul de confirmation sur la même page : on joue l'exemple « Les sachets de mangues » comme un enfant.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:420,height:900}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/test.html');await p.waitForTimeout(100);
const pose=async(pi,wrong)=>{let n=0,err=null;for(;n<80;n++){const tg=await p.evaluate(pi=>{const m=T.S.m[pi],ps=m.pose;if(!ps||m.pdone)return null;const P=T.buildPose(ps.op,ps.nums),t=P.seq[ps.k];return{id:t.id,ans:t.ans,multi:!!t.multi,ask:t.ask}},pi);if(!tg)break;
 if(wrong&&n===1){const bad=tg.ans===','?'5':String((+tg.ans+1)%10);await p.fill(`[data-pc="${tg.id}"]`,bad);if(await p.$(`[data-pc="${tg.id}"]`))await p.press(`[data-pc="${tg.id}"]`,'Enter');err=await p.evaluate(pi=>T.S.m[pi].msg,pi)}
 await p.fill(`[data-pc="${tg.id}"]`,tg.ans);if(tg.multi&&await p.$(`[data-pc="${tg.id}"]`))await p.press(`[data-pc="${tg.id}"]`,'Enter')}
 return{cases:n,err,msg:await p.evaluate(pi=>T.S.m[pi].msg,pi),pdone:await p.evaluate(pi=>T.S.m[pi].pdone,pi)}};
const st=()=>p.evaluate(()=>{const m=T.S.m[0];return{step:T.S.step,msg:m.msg,done:m.done,cdone:m.cdone,nb:m.nb,errors:m.errors,boxes:[...document.querySelectorAll('.zone .zt')].map(x=>x.textContent)}});
const exi=await p.evaluate(()=>[...document.querySelectorAll('[data-ex]')].findIndex(x=>/sachets de mangues/.test(x.textContent)));
await p.click(`[data-ex="${exi}"]`);await p.click('[data-go="1"]');
const story=await p.evaluate(()=>T.storyOf(T.S.ex).map(l=>l[1]+' : '+l[2]));console.log('HISTOIRE\n '+story.join('\n '));
await p.evaluate(()=>{T.S.max=3;T.render()});await p.click('[data-go="2"]');
// questions de compréhension : on répond juste
for(let k=0;k<5;k++){const q=await p.evaluate(()=>{const Q=T.S.Q[T.S.q];return Q?{q:Q.q,ans:Q.ans,opts:Q.opts}:null});if(!q)break;console.log('Q',q.q,'→',q.ans.join());const i=q.opts.indexOf(q.ans[0]);await p.click(`[data-opt="${i}"]`);if(await p.$('[data-act=valid]'))await p.click('[data-act=valid]');await p.waitForTimeout(50)}
await p.click('[data-go="3"]');
const put=async(n,z)=>{const ids=await p.evaluate(n=>T.S.m[0].pieces.filter(x=>x.z==='t').slice(0,n).map(x=>x.id),n);for(const id of ids)await p.click(`[data-id="${id}"]`);await p.click(`[data-z="${z}"] .zh`)};
await put(6,'b0');console.log('6 dans un sachet de 5 :',(await st()).msg);await p.evaluate(()=>{T.S.m[0].sel=[];T.render()});
await put(5,'b0');await p.click('[data-act=check]');console.log('1 sachet :',(await st()).msg);
await p.click('[data-act=addbox]');await put(3,'b1');await p.click('[data-act=check]');console.log('sachet 2 à moitié :',(await st()).msg);
await put(2,'b1');for(const z of ['b2','b3']){await p.click('[data-act=addbox]');await put(5,z)}
await p.click('[data-act=check]');let s=await st();console.log('fini :',s.msg,s.boxes.join(' | '));
await p.screenshot({path:__dirname+'/vig/t16-plateau.png',fullPage:true});
// calcul : on se trompe sur le reste, puis on corrige
const cbs=await p.$$eval('[data-cb]',a=>a.map(x=>x.dataset.cb+':'+(x.dataset.zl||'')));console.log('cases',cbs.join(' '));
const fill=async v=>{const els=await p.$$('[data-cb]');for(let i=0;i<els.length&&i<v.length;i++){await els[i].fill(String(v[i]))}};
await fill([5,5,5,5,4,4,4]);await p.click('[data-act=cchk]');console.log('calcul faux :',(await st()).msg,await p.$$eval('.cb.bad',a=>a.map(x=>x.dataset.cb)));
await p.focus('[data-cb="0-8"]');console.log('zone allumée :',await p.$$eval('.zone.lit',a=>a.map(x=>x.dataset.z)));
await fill([5,5,5,5,3,4,3]);await p.click('[data-act=cchk]');s=await st();console.log('calcul juste :',s.cdone,s.msg);
await p.screenshot({path:__dirname+'/vig/t16-calcul.png',fullPage:true});
console.log('opération posée :',JSON.stringify(await pose(0,true)));await p.screenshot({path:__dirname+'/vig/t16-pose.png',fullPage:true});
await p.click('.calcp [data-go="4"]');console.log('schéma :',await p.evaluate(()=>[...document.querySelectorAll('.bar .seg')].map(x=>x.textContent).join(' ')),'|',await p.evaluate(()=>T.S.bmsg));
const tr=await p.evaluate(()=>({text:T.S.tr.text,T:T.S.tr.ex.total,k:T.S.tr.ex.k}));console.log('nouveau défi :',JSON.stringify(tr));
// partage égal : calcul de confirmation
const e2=await p.evaluate(()=>[...document.querySelectorAll('[data-ex]')].length);await p.click('[data-go="0"]');
const mi=await p.evaluate(()=>[...document.querySelectorAll('[data-ex]')].findIndex(x=>/Maman AFI/.test(x.textContent)));await p.click(`[data-ex="${mi}"]`);
await p.evaluate(()=>{T.S.max=3;T.render()});await p.click('[data-go="3"]');await p.click('[data-act=hint]');await p.click('[data-act=hint]');await p.click('[data-act=hint]');await p.click('[data-act=hint]');await p.click('[data-act=check]');
console.log('égal :',(await st()).msg);console.log('cases égal',await p.$$eval('.cl',a=>a.map(x=>x.textContent.trim()+' ['+x.querySelectorAll('input').length+' cases]')));
await fill([15,15,15,15,15]);await p.click('[data-act=cchk]');console.log('égal calcul :',(await st()).cdone,(await st()).msg);console.log('égal posé :',JSON.stringify(await pose(0,false)));
console.log('bilan :',await p.evaluate(()=>{T.S.max=6;T.render();return null}));await p.click('[data-go="6"]');console.log(await p.$$eval('.rep dt,.rep dd',a=>a.map(x=>x.textContent).join(' | ').slice(0,400)));
console.log('ERRS',errs);await b.close()})();
