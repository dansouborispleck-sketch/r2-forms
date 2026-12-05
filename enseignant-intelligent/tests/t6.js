const {chromium}=require('playwright');
const bub=p=>p.evaluate(()=>{const b=document.querySelector('#bub .t');return b?b.textContent:''});
async function info(p){return p.evaluate(()=>{const pi=T.pid(),c=T.cur(pi),{ts,E,C,ti}=c;
 if(document.querySelector('[data-pc]')){const P=T.buildPose(ts.pose.op,ts.pose.nums),tg=P.seq[ts.pose.k];return{k:'pc',id:tg.id,ans:tg.ans,multi:!!tg.multi,kind:P.kind}}
 if(document.querySelector('[data-op]'))return{k:'op',op:T.stepCtx(E,ti,C,ts).s.op};
 if(document.querySelector('#ri'))return{k:'ri',ans:T.stepCtx(E,ti,C,ts).r};
 const P=T.plan(E,ti,C),pp=P[ts.pi];if(document.querySelector('[data-pick]'))return{k:'pick',ans:pp.ans};
 if(document.querySelector('[data-pf]'))return{k:'pf',ans:pp.fields.map(f=>String(f.ans))};return{k:'?'}})}
const shot={};
async function solveAll(p,tag,doneSel,opts){let guard=0;const wrongDone=new Set();
 while(!(await p.$(doneSel))&&guard++<900){
  if(await p.$('[data-act=nexttask]')){await p.click('[data-act=nexttask]');continue}
  const I=await info(p);
  if(I.k==='op'){await p.click(`[data-op="${I.op}"]`);continue}
  if(I.k==='pc'){const pre=I.kind+I.id.replace(/[\d_].*/,'');
   if(opts.wrong&&!wrongDone.has(pre)&&I.ans!==','){wrongDone.add(pre);const w=String((Number(I.ans)+1)%10)+(I.multi?'0':'');await p.fill(`[data-pc="${I.id}"]`,w);if(I.multi)await p.press(`[data-pc="${I.id}"]`,'Enter');console.log('   wrong',I.id,'->',(await bub(p)).slice(0,150));await p.click('[data-act=ghint]');console.log('   hint  ->',(await bub(p)).slice(0,150))}
   if(opts.shot&&!shot[tag+I.kind+(I.id[0])]&&/^(r1|m1_1|q2|x2|l1|c1|k0|Ar2)$/.test(I.id)){shot[tag+I.kind+I.id[0]]=1;await p.screenshot({path:`p-${tag}-${I.id}.png`,fullPage:true})}
   await p.fill(`[data-pc="${I.id}"]`,I.ans);if(I.multi&&await p.$(`[data-pc="${I.id}"]`))await p.press(`[data-pc="${I.id}"]`,'Enter');continue}
  if(I.k==='ri'){await p.fill('#ri',String(I.ans).replace('.',','));await p.click('[data-act=res]');continue}
  if(I.k==='pick'){await p.click(`[data-pick="${I.ans}"]`);continue}
  if(I.k==='pf'){if(opts.wrong&&!wrongDone.has('tab')&&I.ans[0]===''){wrongDone.add('tab');const d=I.ans.filter(x=>x);for(let i=0;i<I.ans.length;i++)await p.fill('#pf'+i,i<d.length?d[i]:'');await p.click('[data-act=part]');console.log('   table filled from the left ->',(await bub(p)).slice(0,170));await p.screenshot({path:`p-${tag}-table.png`,fullPage:true})}
   for(let i=0;i<I.ans.length;i++)await p.fill('#pf'+i,I.ans[i]);await p.click('[data-act=part]');continue}
  console.log('stuck',I);await p.screenshot({path:`stuck-${tag}.png`,fullPage:true});break}
 console.log(' actions',guard)}
async function play(p,tag,opts){
 while(await p.$('[data-act=next]'))await p.click('[data-act=next]');
 await p.click('[data-act=ready]');
 while(!(await p.$('text=/Passer à la recherche|Passer au partage/'))){const o=await p.$$('[data-opt]');let ok=false;
  for(let i=0;i<o.length&&!ok;i++){await p.click(`[data-opt="${i}"]`);const t=await bub(p);ok=!/Réécoute|Écoute/.test(t)}}
 if(!(await p.$('text=Passer à la recherche')))return console.log(' (partage)');
 await p.click('text=Passer à la recherche');
 await solveAll(p,tag,'text=Continuer : le récapitulatif',opts);
 console.log(' WIN:',(await p.textContent('.win')).replace(/\s+/g,' ').slice(0,900));
 await p.click('text=Continuer : le récapitulatif');await p.screenshot({path:`p-${tag}-recap.png`,fullPage:true});
 await p.click('text=Nouveau défi >> nth=-1');const card=await p.$('.card p');console.log(' transfer:',card?(await card.textContent()).slice(0,240):'none');
 if(card)await solveAll(p,tag+'T','text=Voir le bilan',{});
 await p.click('text=Voir le bilan');console.log(' bilan ok');
}
(async()=>{const b=await chromium.launch();const which=process.argv[2];
const p=await b.newPage({viewport:{width:420,height:900}});p.setDefaultTimeout(5000);const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));

if(which==='m'){await p.addInitScript(()=>{const resp={kind:'general',supported:true,statement:'Un commerçant achète 25 sacs de riz à 15 750 F le sac. Les frais de transport sont de 12 500 F. Il revend chaque sac à 18 000 F. Calcule le prix d’achat, le prix de revient, le prix de vente total et le bénéfice. 6 m de tissu coûtent 9 000 F : combien coûtent 10 m ?',place:'boutique',
cast:[{name:'TONTON YAO',adult:true,g:'m'},{name:'AMA',adult:false,g:'f'}],
givens:[{id:'n1',value:25,unit:'sac',label:'le nombre de sacs',item:{kind:'riz'}},{id:'n2',value:15750,unit:'F',label:'le prix d’un sac',item:{kind:'argent'}},{id:'n3',value:12500,unit:'F',label:'les frais de transport',item:{kind:'argent'}},{id:'n4',value:18000,unit:'F',label:'le prix de vente d’un sac',item:{kind:'argent'}},{id:'n5',value:6,unit:'m',label:'la longueur de tissu',item:{kind:'habit'}},{id:'n6',value:9000,unit:'F',label:'le prix de ce tissu',item:{kind:'argent'}},{id:'n7',value:10,unit:'m',label:'la nouvelle longueur',item:{kind:'habit'}}],
tasks:[{type:'formula',f:'prix_total',args:{pu:'n2',q:'n1'},title:'Calcule le prix d’achat.',answer:'Le prix d’achat est {r}.'},{type:'formula',f:'prix_revient',args:{pa:'t1',f:'n3'},title:'Calcule le prix de revient.',answer:'Le prix de revient est {r}.'},
{type:'formula',f:'prix_total',args:{pu:'n4',q:'n1'},title:'Calcule le prix de vente total.',answer:'Il vend le tout {r}.'},{type:'formula',f:'benefice',args:{pv:'t3',pr:'t2'},title:'Calcule le bénéfice.',answer:'Son bénéfice est {r}.'},
{type:'prop',q1:'n5',v1:'n6',q2:'n7',label:'le prix de 10 m de tissu',title:'Combien coûtent 10 m de tissu ?',answer:'10 m coûtent {r}.'},{type:'formula',f:'moyenne',args:{list:['n2','n4']},title:'Prix moyen d’un sac',answer:'{r}'},{type:'formula',f:'pourcentage',args:{x:'n4',p:'n1'},title:'25 % du prix de vente',answer:'{r}'}],
ask:'Aide-moi à faire mes comptes !',asker:0,lines:[{who:0,text:'J’ai acheté {n1} de riz.'}]};
window.claude={use:async n=>n==='sample'?{json:async()=>resp,limits:async()=>({images:true})}:null}})}
await p.goto('file://'+__dirname+'/test.html');
if(which==='m'){await p.fill('#extext','test');await p.click('[data-act=read]');await p.waitForSelector('[data-act=next]');console.log('story started, step',await p.evaluate(()=>T.S.step),'form?',!!(await p.$('#val')));await play(p,'m',{wrong:false});}
const ex=await p.$$eval('[data-ex]',a=>a.map(x=>x.querySelector('b').textContent));if(which==null)console.log(ex);
for(let i=0;i<ex.length;i++){if(which!=null&&which!=String(i))continue;console.log('=== EX',i,ex[i]);await p.click('[data-go="0"]');await p.click(`[data-ex="${i}"]`);await p.click('[data-go="1"]');await play(p,'e'+i,{wrong:true,shot:1});
 console.log(' sw',await p.evaluate(()=>document.documentElement.scrollWidth))}
console.log('ERRS',errs.slice(0,5));await b.close()})();
