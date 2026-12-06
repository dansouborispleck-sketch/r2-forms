// Durées : trois méthodes au choix (conversion en minutes, soustraction en colonnes, bonds), changement de méthode, vérification croisée, bilan.
const {chromium}=require('playwright');const D0=require('./t19-drafts.json')[0];
const mk=(h1,m1,h2,m2)=>{const d=JSON.parse(JSON.stringify(D0));d.times[0].h=h1;d.times[0].m=m1;d.times[1].h=h2;d.times[1].m=m2;
 const t=(h,m)=>`${h} h${m?' '+m+' min':''}`;d.statement=`Maman a quitté la maison à ${t(h1,m1)} et y est retournée à ${t(h2,m2)}. Calcule la durée de ses courses.`;return d};
(async()=>{const b=await chromium.launch();const errs=[];
async function open(d){const p=await b.newPage({viewport:{width:420,height:900}});p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(d=>{window.claude={use:async n=>n==='sample'?{json:async()=>d,limits:async()=>({images:false})}:null}},d);
 await p.goto('file://'+__dirname+'/test.html');await p.fill('#extext',d.statement);await p.click('[data-act=read]');await p.waitForTimeout(300);
 await p.evaluate(()=>{T.S.max=3;T.render()});await p.click('[data-go="3"]');await p.waitForTimeout(150);return p}
const state=p=>p.evaluate(()=>{const c=T.cur(0);if(c.m.done)return{end:1};if(c.ts.done)return{next:1};if(!c.ts.meth)return{choose:1};
 if(c.ts.pose){const P=T.buildPose(c.ts.pose.op,c.ts.pose.nums),t=P.seq[c.ts.pose.k];return{pc:t.id,ans:t.ans,multi:!!t.multi,op:c.ts.pose.op+' '+c.ts.pose.nums.join(',')}}
 const P=T.plan(c.E,c.ti,c.C,c.ts.meth),q=P[c.ts.pi];return{q:q.q,f:q.fields.map(f=>f.ans)}});
async function play(p,meth,o={}){const log=[];let wrong=o.wrong||0;
 for(let n=0;n<200;n++){const s=await state(p);if(s.end)break;
  if(s.next){log.push('FIN: '+await p.evaluate(()=>T.cur(0).m.msg));if(o.shot)await p.screenshot({path:__dirname+'/vig/'+o.shot+'-fin.png',fullPage:true});await p.click('[data-act=nexttask]');continue}
  if(s.choose){await p.click(`[data-m="${meth}"]`);continue}
  if(s.pc){if(!log.length||log[log.length-1]!=='pose '+s.op)log.push('pose '+s.op);
   if(wrong>0){wrong--;const bad=s.ans===','?'5':String((+s.ans+1)%10);await p.fill(`[data-pc="${s.pc}"]`,bad);if(await p.$(`[data-pc="${s.pc}"]`))await p.press(`[data-pc="${s.pc}"]`,'Enter');log.push('  erreur → '+await p.evaluate(()=>T.cur(0).m.msg))}
   await p.fill(`[data-pc="${s.pc}"]`,s.ans);if(s.multi&&await p.$(`[data-pc="${s.pc}"]`))await p.press(`[data-pc="${s.pc}"]`,'Enter');
   if(o.mid&&n===o.mid)await p.screenshot({path:__dirname+'/vig/'+o.shot+'-milieu.png',fullPage:true});continue}
  log.push('Q '+s.q+' → '+s.f.join(','));if(o.mid&&n===o.mid)await p.screenshot({path:__dirname+'/vig/'+o.shot+'-milieu.png',fullPage:true});
  for(let i=0;i<s.f.length;i++)await p.fill('#pf'+i,String(s.f[i]));await p.click('[data-act=part]')}
 return log}
// 1. le choix s'affiche
let p=await open(mk(9,20,17,45));console.log('choix :',await p.$$eval('.meth b',a=>a.map(x=>x.textContent)));await p.screenshot({path:__dirname+'/vig/t20-choix.png',fullPage:true});
console.log('\n== conversion ==\n'+(await play(p,'conv',{wrong:1,shot:'t20-conv',mid:25})).join('\n'));
console.log('bilan :',await p.evaluate(()=>{T.S.max=6;return T.reportG().map(r=>r.join(' : ')).filter(x=>/Tâche|Durée|méthode/i.test(x)).join(' | ')}));await p.close();
// 2. colonnes avec retenue : 9 h 50 → 17 h 15
p=await open(mk(9,50,17,15));console.log('\n== colonnes (casser 1 h) ==\n'+(await play(p,'col',{shot:'t20-col',mid:3})).join('\n'));await p.close();
// 3. colonnes sans retenue, puis bonds
p=await open(mk(9,20,17,45));console.log('\n== colonnes ==\n'+(await play(p,'col')).join('\n'));await p.close();
p=await open(mk(9,20,17,45));console.log('\n== bonds ==\n'+(await play(p,'bonds')).join('\n'));await p.close();
// 4. heures pile en conversion ; même heure
p=await open(mk(8,0,11,0));console.log('\n== conversion, heures pile ==\n'+(await play(p,'conv')).join('\n'));await p.close();
p=await open(mk(14,10,14,55));console.log('\n== conversion, même heure ==\n'+(await play(p,'conv')).join('\n'));await p.close();
// 5. changer de méthode en cours de route
p=await open(mk(9,20,17,45));await p.click('[data-m="bonds"]');await p.click('[data-act=remeth]');console.log('\nchanger :',await p.evaluate(()=>[T.cur(0).ts.meth,T.cur(0).m.msg]));
await play(p,'col');console.log('bilan :',await p.evaluate(()=>T.reportG().map(r=>r.join(' : ')).filter(x=>/méthode/.test(x)).join(' | ')));await p.close();
// 6. trois erreurs : LUMI propose une autre méthode
p=await open(mk(9,50,17,15));await p.click('[data-m="col"]');for(let k=0;k<3;k++){await p.fill('#pf0','1');await p.fill('#pf1','1');await p.click('[data-act=part]')}console.log('\nbloqué :',await p.evaluate(()=>T.cur(0).m.msg));await p.close();
console.log('ERRS',errs);await b.close()})();
