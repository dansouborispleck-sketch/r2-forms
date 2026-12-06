// Test de positionnement : questions sans aide, montée ou descente de classe, étape proposée, confirmation par l'adulte.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
// profil : (classe, question) -> réponse juste ou non. lvl = dernière classe maîtrisée, upto = dans la classe suivante, nombre de sections justes
const run=async(lang,c,grade,prof,shot)=>{const p=await b.newPage({viewport:{width:420,height:900},deviceScaleFactor:shot?2:1});p.on('pageerror',e=>errs.push(lang+' '+e.message));
 await p.goto('file://'+__dirname+'/test.html?lang='+lang+'&country='+c);await p.waitForTimeout(200);
 await p.fill('#kname','Afi');await p.selectOption('#kgrade',grade);await p.click('[data-act=pk_add]');
 await p.click('[data-act=pl_open]');if(shot)await p.screenshot({path:__dirname+'/vig/t24-intro.png'});await p.click('[data-act=pl_go]');
 const asked=[];let k=0;
 while(k++<60){const q=await p.evaluate(()=>{const P=T.S.pl;return P.end?null:{g:P.g,j:P.j,t:P.it&&P.it.t,ans:P.it&&String(P.it.ans),n:P.it&&P.it.opts.length}});if(!q)break;
  if(!q.t){errs.push('pas de question '+JSON.stringify(q));break}asked.push(q.g+':'+q.j);
  if(shot&&k===3)await p.screenshot({path:__dirname+'/vig/t24-question.png'});
  if(prof(q.g,q.j))await p.click(`[data-act=pl_a][data-v="${q.ans.replace(/"/g,'\\"')}"]`);else await p.click('[data-act=pl_skip]')}
 const r=await p.evaluate(()=>({end:T.S.pl.end,res:T.S.pl.res,txt:document.querySelector('#stage').innerText.replace(/\s+/g,' ')}));
 if(shot)await p.screenshot({path:__dirname+'/vig/t24-resultat.png'});
 await p.click('[data-act=pl_ok]');const s=await p.evaluate(()=>({pi:T.S.pi&&{g:T.S.pi.g,idx:T.S.pi.idx},page:T.S.page}));
 if(shot){await p.screenshot({path:__dirname+'/vig/t24-depart.png'});await p.click('[data-act=p_map]');await p.click('[data-act=p_jump][data-i="3"]');s.jump=await p.evaluate(()=>T.S.pi&&T.S.pi.idx);await p.click('[data-act=p_home]');s.card=await p.$eval('.kidc',e=>e.innerText.replace(/\s+/g,' '))}
 await p.close();return{asked:asked.length,...r,...s}};
const G=['CP1','CP2','CE1','CE2','CM1','CM2'];
const upTo=(lvl,sec)=>(g,j)=>G.indexOf(g)<=G.indexOf(lvl)||(G.indexOf(g)===G.indexOf(lvl)+1&&j<sec);
const cases=[
 ['tout juste, CE2','fr','TG','CE2',()=>true,{g:'CM2',n:0}],
 ['ne sait rien, CE2','fr','TG','CE2',()=>false,{g:'CP1',n:0}],
 ['sait le CP2, inscrit en CE1','fr','TG','CE1',upTo('CP2',0),{g:'CE1',n:0}],
 ['sait le CE1 et 3 sections du CE2, inscrit en CM1','en','GH','CE2',upTo('CE1',3),{g:'CE2',n:36}],
 ['CM2 tout juste, inscrit en CM2','es','XX','CM2',()=>true,{g:'CM2',n:72}],
 ['CP1 inscrit, sait 2 sections','fr','SN','CP1',upTo('XX',2),{g:'CP1',n:24}],
];
for(const [name,lang,c,grade,prof,want] of cases){const r=await run(lang,c,grade,prof,name.startsWith('sait le CE1'));
 const ok=r.end&&r.end.g===want.g&&r.end.n===want.n&&r.pi&&r.pi.g===want.g&&r.pi.idx===want.n;if(!ok)errs.push(name+' : '+JSON.stringify(r.end)+' attendu '+JSON.stringify(want));
 console.log(ok?'OK ':'KO ',name,'| questions :',r.asked,'| résultats :',Object.entries(r.res).map(([g,v])=>g+' '+v.s+'/6').join(', '),'| départ :',JSON.stringify(r.pi),r.jump!=null?'| pierre 4 → exercice '+(r.jump+1):'');
 console.log('    ',r.txt.slice(0,260));if(r.card)console.log('     carte :',r.card)}
// chaque section testée a une question à choix dans chaque pays et chaque langue
for(const lang of ['fr','en','es'])for(const c of ['TG','GH']){const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/test.html?lang='+lang+'&country='+c);await p.waitForTimeout(150);
 const bad=await p.evaluate(()=>{const bad=[];for(const g of Object.keys(T.PATH))for(let s=0;s<30;s++){T.S.pl={kid:'x',seed:s,cls:g,res:{},nq:0,end:null};for(let j=0;j<6;j++){T.S.pl.g=g;T.S.pl.j=j;T.S.pl.ok=[];
  try{T.plItem()}catch(e){bad.push(g+j+' '+e.message);continue}const it=T.S.pl.it;if(!it||!it.opts.some(o=>String(o.v)===String(it.ans)))bad.push(g+' '+j)}}return bad});
 if(bad.length)errs.push(lang+c+' '+bad.slice(0,5).join(';'));console.log('génération',lang,c,bad.length?'KO '+bad.length:'OK');await p.close()}
console.log('ERRS',JSON.stringify(errs));await b.close()})();
