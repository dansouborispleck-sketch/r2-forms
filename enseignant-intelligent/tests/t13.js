const {chromium}=require('playwright');
const NOEL="AFI achète 6 mangues à 250 F l’une chez MAMAN ADJO. Elle paie avec un billet de 2 000 F. Combien MAMAN ADJO doit-elle lui rendre ?";
(async()=>{const b=await chromium.launch();const errs=[];
const st=p=>p.evaluate(()=>({step:T.S.step,title:T.S.title,form:!!document.querySelector('#val,[data-act=create]'),status:T.S.status}));
async function page(mock){const p=await b.newPage({viewport:{width:420,height:900}});p.on('pageerror',e=>errs.push(e.message));
 if(mock)await p.addInitScript(m=>{window.claude={use:async n=>n==='sample'?{json:async()=>{if(m==='throw'){const e=new Error('x');e.code='rate_limited';throw e}return m==='unsup'?{kind:'general',supported:false,reason:'Je ne sais pas.'}:{kind:'general',supported:true,cast:[],givens:[{id:'n1',value:-3}],tasks:[{type:'calc',steps:[{a:'n9',op:'+',b:'n8'}]}]}},limits:async()=>({images:true})}:null}},mock);
 await p.goto('file://'+__dirname+'/test.html');return p}
for(const m of [null,'unsup','bad','throw']){const p=await page(m);
 await p.fill('#extext',NOEL);await p.click('[data-act=read]');await p.waitForTimeout(300);console.log(m||'local','monnaie ->',JSON.stringify(await st(p)));
 await p.click('[data-go="0"]');await p.fill('#extext','Bonjour, ceci est une phrase sans nombre.');await p.click('[data-act=read]');await p.waitForTimeout(300);console.log(m||'local','texte vide ->',JSON.stringify(await st(p)));
 await p.click('[data-go="0"]').catch(()=>{});await p.fill('#extext','M. KUNA offre 27 000 F à MAWULE et TEDO. MAWULE doit prendre 3 000 F de plus que TEDO. Combien chacun reçoit-il ?');await p.click('[data-act=read]');await p.waitForTimeout(300);console.log(m||'local','partage ->',JSON.stringify(await st(p)));
 await p.close()}
console.log('ERRS',errs);await b.close()})();
