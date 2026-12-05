// Vignettes : Claude simulé dessine chaque réplique ; on vérifie l'affichage progressif, la bande d'images et le nettoyage.
const {chromium}=require('playwright');
const GOOD={kind:'general',supported:true,statement:'AFI achète 6 mangues à 250 F l’une chez MAMAN ADJO. Elle paie avec un billet de 2 000 F. Combien doit-on lui rendre ?',place:'marche',cast:[{name:'MAMAN ADJO',role:'la vendeuse',adult:true,g:'f'},{name:'AFI',role:'la cliente',adult:false,g:'f'}],
 givens:[{id:'n1',value:6,unit:'mangue',label:'le nombre de mangues',item:{kind:'fruit'}},{id:'n2',value:250,unit:'F',label:'le prix d’une mangue'},{id:'n3',value:2000,unit:'F',label:'le billet donné'}],
 tasks:[{type:'formula',f:'prix_total',args:{pu:'n2',q:'n1'},title:'Calcule le prix des mangues.',answer:'Les mangues coûtent {r}.'},{type:'formula',f:'monnaie',args:{donne:'n3',prix:'t1'},title:'Combien doit-on lui rendre ?',answer:'On lui rend {r}.'}],ask:'Aide-moi à compter ma monnaie !',asker:1,lines:[{who:1,text:'Je voudrais {n1}, s’il vous plaît.'},{who:0,text:'Une mangue coûte {n2}.'},{who:1,text:'Je paie avec un billet de {n3}.'}]};
const SVG=(c)=>`Voici :<svg viewBox="0 0 320 200"><script>window.__pwned=1</script><rect width="320" height="200" fill="${c}"/><text x="10" y="20">250 F</text><use href="#vp1" x="100" y="80" width="50" height="107"/><circle cx="60" cy="60" r="20" fill="#f28c28" onclick="window.__pwned=1"/></svg>`;
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:420,height:900}});p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(([good,cols])=>{let n=0;window.__vig=[];const f=async(pr,o)=>{const k=n++;window.__vig.push(+(/vignette pour la réplique (\d+)/.exec(pr)||[])[1]);await new Promise(r=>setTimeout(r,150));if(k===2)return{text:'pas de dessin'};return{text:cols[k%cols.length]}};
  f.json=async()=>good;f.limits=async()=>({images:true});window.claude={use:async x=>x==='sample'?f:null}},[GOOD,['#9fd3ef','#f4e3c3','#8cc070','#c98e5a','#eee','#ddd'].map(SVG)]);
 await p.goto('file://'+__dirname+'/test.html');await p.waitForTimeout(100);
 await p.fill('#extext',GOOD.statement);await p.click('[data-act=read]');
 const st=()=>p.evaluate(()=>({step:T.S.step,line:T.S.line,vig:Object.keys(T.S.vig||{}).map(Number),bad:Object.keys(T.S.vigBad||{}).map(Number),shown:!!document.querySelector('.vig .vf svg'),wait:!!document.querySelector('.vig .vm i'),scene:!!document.querySelector('.scene'),strip:document.querySelectorAll('.vig .strip button').length,pwned:!!window.__pwned,text:document.querySelectorAll('.vig text').length,use:document.querySelectorAll('.vig .vf use[href="#vp1"]').length,sym:document.querySelectorAll('symbol[id^=vp]').length,asked:window.__vig}));
 console.log('début   ',JSON.stringify(await st()));
 await p.click('[data-act=next]');console.log('rép. 1  ',JSON.stringify(await st()));
 await p.waitForTimeout(1500);console.log('dessiné ',JSON.stringify(await st()));
 await p.click('[data-act=next]');await p.click('[data-act=next]');await p.click('[data-act=next]');console.log('rép. 4  ',JSON.stringify(await st()));
 await p.screenshot({path:__dirname+'/vig/t15.png',fullPage:true});
 await p.click('.vig .strip button');console.log('miniature',JSON.stringify(await st()));
 console.log('ERRS',errs);await b.close()})();
