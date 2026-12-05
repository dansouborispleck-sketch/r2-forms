const {chromium}=require('playwright');
const GOOD={kind:'general',supported:true,statement:'AFI achète 6 mangues à 250 F l’une chez MAMAN ADJO. Elle paie avec un billet de 2 000 F. Combien doit-on lui rendre ?',place:'marche',cast:[{name:'MAMAN ADJO',adult:true,g:'f'},{name:'AFI',adult:false,g:'f'}],
 givens:[{id:'n1',value:6,unit:'mangue',label:'le nombre de mangues',item:{kind:'fruit'}},{id:'n2',value:250,unit:'F',label:'le prix d’une mangue'},{id:'n3',value:2000,unit:'F',label:'le billet donné'}],
 tasks:[{type:'formula',f:'prix_total',args:{pu:'n2',q:'n1'},title:'Calcule le prix des mangues.',answer:'Les mangues coûtent {r}.'},{type:'formula',f:'monnaie',args:{donne:'n3',prix:'t1'},title:'Combien doit-on lui rendre ?',answer:'On lui rend {r}.'}],ask:'Aide-moi à compter ma monnaie !',asker:1,lines:[{who:1,text:'Je voudrais {n1}, s’il vous plaît.'}]};
const BAD={...GOOD,tasks:[{type:'calc',title:'x',steps:[{a:'n3',op:'-',b:'n9'}]}]};
(async()=>{const b=await chromium.launch();const errs=[];
async function run(seq,label,noClaude){const p=await b.newPage({viewport:{width:420,height:900}});p.on('pageerror',e=>errs.push(e.message));
 if(!noClaude)await p.addInitScript(seq=>{let i=0;window.__calls=[];window.claude={use:async n=>n==='sample'?{json:async(pr)=>{window.__calls.push(pr.length);const m=seq[Math.min(i++,seq.length-1)];if(m==='throw'){const e=new Error('x');e.code='rate_limited';throw e}return m},limits:async()=>({images:true})}:null}},seq);
 await p.goto('file://'+__dirname+'/test.html');await p.fill('#extext','AFI achète 6 mangues à 250 F l’une chez MAMAN ADJO. Elle paie avec un billet de 2 000 F. Combien doit-on lui rendre ?');await p.click('[data-act=read]');await p.waitForTimeout(400);
 const o=await p.evaluate(()=>({step:T.S.step,max:T.S.max,title:T.S.title,byClaude:T.S.byClaude,status:T.S.status,calls:window.__calls&&window.__calls.length,form:!!document.querySelector('#val')}));
 if(o.step===1&&label==='good')await p.screenshot({path:'claude-story.png',fullPage:true});
 console.log(label.padEnd(10),JSON.stringify(o));await p.close()}
await run([GOOD],'good');await run([BAD,GOOD],'bad→good');await run([BAD,BAD,BAD],'bad×3');await run([{kind:'general',supported:false,reason:'C’est un exercice de tracé.'}],'unsup');await run(['throw'],'error');await run([],'no claude',true);
console.log('ERRS',errs);await b.close()})();
