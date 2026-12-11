// Vivre le calcul dans les parcours : choisir l'opération, choisir une méthode, manipuler, avancer sur la droite des nombres, poser, écrire le calcul.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:420,height:900},deviceScaleFactor:1});p.on('pageerror',e=>errs.push(e.message));
const LANG=process.argv[2]||'fr',C=process.argv[3]||'TG';
await p.goto('file://'+__dirname+`/test.html?lang=${LANG}&country=${C}`);await p.waitForTimeout(200);
await p.fill('#kname','Afi');await p.selectOption('#kgrade','CP1');await p.click('[data-act=pk_add]');await p.click('[data-act=p_open]');
const st=()=>p.evaluate(()=>{const q=T.S.pi,lv=q.lv,w=lv&&lv.w;let tg=null;if(w&&w.kind==='pose'){const P=T.buildPose(w.op,w.nums);tg=P.seq[w.k]&&{id:P.seq[w.k].id,ans:P.seq[w.k].ans,multi:!!P.seq[w.k].multi}}
 return{ok:q.ok,fail:q.fail,ans:q.ans,L:q.L,lv:lv&&{opOk:lv.opOk,meth:lv.meth,err:lv.err,msg:lv.msg,w:w&&{kind:w.kind,k:w.k,S:w.S&&w.S.map(s=>s.dec?String(Number(s.ans)/s.dec).replace('.',T.LANG==='en'?'.':','):s.ans),z:w.z,f:w.f,loose:w.loose,t:w.t,pl:w.pl,pos:w.pos,n:w.n,b:w.b,op:w.op,lines:w.lines,tap:w.tap}},tg}});
const load=(type,o,seed,meth)=>p.evaluate(([type,o,seed])=>{const R=T.mkR(T.hashS('t25|'+seed)),it=T.PG[type](R,o,['Ama','Kofi','Yao','Afi']);const S=T.S;S.pi={...it,kind:'pick',g:'CP1',idx:0,rev:false,err:0,seq:[],ok:false,fail:false,bad:null,msg:'',kid:T.kidNow().id,c:T.CTRY};S.pi.lv=T.lvNew(it);if(S.pi.lv.opOk&&S.pi.lv.meth)T.lvStart(S.pi,S.pi.lv.meth);T.render()},[type,o,seed]);
async function solve(meth,shot){let s=await st(),g=0;
 if(!s.lv.opOk){await p.click(`[data-act=lv_op][data-o="${s.L.op}"]`);s=await st()}
 if(!s.lv.meth){await p.click(`[data-act=lv_m][data-m="${meth}"]`);s=await st()}
 while(!s.ok&&!s.fail&&g++<300){const w=s.lv.w,o=s.L.obj||{};
  if(shot&&g===3)await p.screenshot({path:__dirname+`/vig/t25-${shot}.png`});
  if(w.kind==='tete'){await p.fill('[data-lv=t]',s.L.dec?String(s.ans/s.L.dec).replace('.',LANG==='en'?'.':','):String(s.ans));await p.click('[data-act=lv_ok]')}
  else if(w.kind==='count'){if(w.tap.length<o.n)await p.click(`[data-act=lv_o][data-i="${w.tap.length}"]`);else{await p.fill('[data-lv=t]',String(s.ans));await p.click('[data-act=lv_ok]')}}
  else if(w.kind==='join'){const i=w.z.findIndex(z=>z!=='c');await p.click(`[data-act=lv_o][data-i="${i}"]`)}
  else if(w.kind==='take'){const n=w.z.filter(z=>z==='g').length;if(n<o.c)await p.click(`[data-act=lv_o][data-i="${w.z.findIndex(z=>z==='a')}"]`);else await p.click('[data-act=lv_ok]')}
  else if(w.kind==='frame')await p.click(`[data-act=lv_o][data-i="${w.f.indexOf(0)}"]`);
  else if(w.kind==='tens'){await p.click(`.stkb:not(.on)`)}
  else if(w.kind==='groups')await p.click('.ptable');
  else if(w.kind==='share'){const i=w.pl.indexOf(Math.min(...w.pl));await p.click(`[data-act=lv_o][data-i="${i}"]`)}
  else if(w.kind==='steps'){await p.fill('[data-lv=s]',w.S[w.k]);await p.click('[data-act=lv_ok]')}
  else if(w.kind==='tap'){await p.click(`g[data-act=lv_o][data-i="${w.pos+(w.op==='+'?1:-1)}"]`)}
  else if(w.kind==='pose'){await p.fill(`[data-pc="${s.tg.id}"]`,s.tg.ans);if(s.tg.multi&&await p.evaluate(id=>!!document.querySelector(`[data-pc="${id}"]`),s.tg.id))await p.click('[data-act=pok]')}
  else if(w.kind==='calc'){for(const [l,ln] of w.lines.entries())for(const [i,t] of ln.entries())if(t&&t.b!=null)await p.fill(`[data-lv="${l}-${i}"]`,String(t.b),{timeout:3000});if(shot)await p.screenshot({path:__dirname+`/vig/t25-${shot}-calc.png`});await p.click('[data-act=lv_ok]')}
  s=await st()}
 return s}
const CASES=[['count',{max:10}],['addP',{max:10}],['subP',{max:10}],['addN',{max:20}],['subN',{max:20}],['bond',{to:10}],['tens',{lo:11,hi:30}],['money',{L:2}],['seq',{max:10,d:1}],
 ['tensU',{}],['skip',{s:5}],['add2',{c:0}],['sub2',{c:0}],['add2',{c:1}],['sub2',{c:1}],['addS',{c:0}],['subS',{c:1}],['double',{max:10}],['double',{max:25}],['half',{max:10}],['mulG',{}],['mul',{t:[2,5,10]}],['shareG',{max:20}],['money2',{L:2}],['ruler',{}],
 ['blocks',{}],['cdu',{}],['seqS',{s:10,d:1}],['compl',{to:100,st:1}],['compl',{to:1000,st:50}],['compl',{to:100,st:10}],['add3',{c:2}],['sub3',{c:2}],['addS3',{c:1}],['subS3',{c:1}],['mul21',{c:1}],['mulS',{}],['divG',{}],['divG',{r:1}],['money3',{}],['change',{}],['dur',{}],['conv',{k:['mcm']}],['twoBuy',{}],['twoGive',{}],
 ['place4',{}],['compose',{}],['round',{p:100}],['round',{p:10}],['add4',{c:2}],['sub4',{c:2}],['addS4',{c:1}],['subS4',{c:2}],['mulM',{t:[6,7,8,9]}],['mul10',{}],['mul31',{}],['mul22',{}],['divP',{d:2}],['divP',{d:3,r:1}],['divRest',{}],['divS',{}],['fracPic',{}],['fracOf',{}],['perim',{k:'rect'}],['perim',{k:'tri'}],['dur2',{}],['convT',{}],['conv2',{}],['buy2',{}],['boxLeft',{}],['bus',{}],
 ['place6',{}],['decRead',{}],['fr2dec',{}],['decAdd',{}],['decSub',{}],['decMul',{}],['mul32',{}],['div2d',{}],['div2d',{r:1}],['fracEq',{}],['fracQ',{}],['areaGrid',{}],['areaRect',{k:'rect'}],['areaRect',{k:'sq'}],['conv3',{k:['cm2m']}],['conv3',{k:['g2kg']}],['conv3',{}],['secs',{}],['prop',{}],['prop2',{}],
 ['place9',{}],['round9',{}],['dec10',{}],['decMul2',{}],['divDec',{}],['decDiv',{}],['fracSimp',{}],['fracAdd',{}],['fr2dec2',{}],['pct',{}],['discount',{}],['scale',{}],['speed',{k:'d'}],['speed',{k:'v'}],['speed',{k:'t'}],['triArea',{}],['circle',{k:'p'}],['circle',{k:'a'}],['vol',{}],['conv4',{}],['mean',{}],['noise',{}],
 ['prRev',{L:1,k:'PR'}],['prRev',{L:1,k:'F'}],['prRev',{L:2,k:'PA'}],['benef',{L:1,k:'B'}],['benef',{L:2,k:'PV'}],['benef',{L:3,k:'PR'}],['perte',{L:1,k:'P'}],['perte',{L:2,k:'PV'}],['budget',{L:1,k:'E'}],['budget',{L:2,k:'D'}],['budget',{L:3,k:'G'}],['echChain',{L:2}],['echChain',{L:3}],
 ['chg',{max:10,k:'AC'}],['chg',{max:10,k:'AS'}],['chg',{max:10,k:'RC'}],['chg',{max:20,k:'RS'}],['chg',{max:100,k:'RS'}],['cmpA',{max:10,k:'D'}],['cmpA',{max:20,k:'G',trap:1}],['cmpA',{max:100,k:'P',trap:1}],['cmpA',{max:100000,k:'G'}],['cmpM',{L:1,k:'P'}],['cmpM',{L:2,k:'T'}],['cmpM',{L:3,k:'N'}],['cart',{L:1}],['cart',{L:2}],['boxN',{L:1}],['boxN',{L:3}],['propShare',{k:'R'}],['propShare',{k:'C'}],['fnTab',{k:'O'}],['fnTab',{k:'I'}],['both',{lo:3,hi:5}]];
const SHOT={'decMul2/pose':'cm2-pose-dec','divDec/pose':'cm2-div-dec','fracSimp/stp':'cm2-simplifier','pct/stp':'cm2-pourcent','discount/stp':'cm2-remise','speed/stp':'cm2-vitesse','circle/pose':'cm2-pose-pi','circle/stp':'cm2-cercle','vol/stp':'cm2-volume','mean/stp':'cm2-moyenne','noise/stp':'cm2-bruit','triArea/stp':'cm2-triangle','decAdd/pose':'cm1-pose-dec','decMul/stp':'cm1-virgule','mul32/pose':'cm1-pose-mul32','div2d/stp':'cm1-multiples','div2d/pose':'cm1-potence','fracQ/stp':'cm1-schema','areaGrid/rep':'cm1-aire-lignes','areaRect/stp':'cm1-aire','prop/stp':'cm1-prop','conv3/tete':'cm1-conv','count/obj':'compter','addP/obj':'ajouter-objets','subP/obj':'retirer-objets','addN/line':'droite-cp1','bond/obj':'boite','tens/obj':'paquets','money/obj':'pieces','add2/line':'droite-cp2','sub2/pose':'pose-sub','shareG/obj':'partage','mulG/rep':'groupes','addS/pose':'pose-add','compl/stp':'ce1-complement','mul21/pose':'ce1-pose-mul','mul21/stp':'ce1-decompose','divG/obj':'ce1-paquets','change/stp':'ce1-rendre','dur/stp':'ce1-duree','twoBuy/stp':'ce1-etapes','sub3/pose':'ce1-pose-sub','blocks/stp':'ce1-blocs','divP/pose':'ce2-potence','fracOf/stp':'ce2-schema','perim/stp':'ce2-perim','mul22/pose':'ce2-pose-mul22','boxLeft/stp':'ce2-boites','fracPic/stp':'ce2-fraction','buy2/stp':'ce2-achats','round/stp':'ce2-arrondi','prRev/stp':'ce2-prix-revient','benef/stp':'ce2-benefice','perte/stp':'ce2-perte','budget/stp':'ce2-budget','echChain/stp':'cm1-echanges','chg/stp':'types-chg','cmpA/stp':'types-cmpA','cmpM/stp':'types-cmpM','cart/stp':'types-cart','boxN/stp':'types-boxN','propShare/stp':'types-prop','fnTab/stp':'types-fn','both/stp':'types-both'};
let n=0;for(const [type,o] of CASES)for(let s=1;s<=4;s++){const meths=await p.evaluate(([t,o,s])=>(T.PG[t](T.mkR(T.hashS('t25|'+s)),o,['Ama','Kofi','Yao','Afi']).L||{meths:[]}).meths,[type,o,s]);
 for(const m of meths){await load(type,o,s);const shot=s===1?SHOT[type+'/'+m]:null;if(shot&&!(await st()).lv.opOk)await p.screenshot({path:__dirname+`/vig/t25-${shot}-op.png`});
  let r;try{r=await solve(m,shot)}catch(e){console.log("ÉCHEC",type,m,s,JSON.stringify((await st()).lv).slice(0,400));throw e}n++;{const tx=await p.evaluate(()=>document.body.innerText);if(/undefined|NaN/.test(tx))errs.push(`${type}/${m}/${s} : texte undefined/NaN`)}if(!r.ok)errs.push(`${type}/${m}/${s} : ${JSON.stringify(r.lv)}`);if(shot)await p.screenshot({path:__dirname+`/vig/t25-${shot}-fin.png`})}}
console.log('exercices résolus :',n);
console.log('décimaux :',await p.evaluate(()=>['12,5','12.50','12,50','1 234,5','1,234.5','12,345','12,3,4','abc'].map(v=>v+'→'+T.lvVal(v,100)).join(' ')));
// erreurs, indices, mauvaise opération, « Montre-moi »
await load('subP',{max:10},7);await p.click('[data-act=lv_op][data-o="+"]');let s=await st();console.log('mauvaise opération :',s.lv.msg);
await p.click('[data-act=lv_op][data-o="-"]');await p.evaluate(()=>{T.lvStart(T.S.pi,'tete');T.render()});await p.fill('[data-lv=t]','99');await p.click('[data-act=lv_ok]');s=await st();console.log('erreur 1 :',s.lv.msg);
await p.fill('[data-lv=t]','98');await p.click('[data-act=lv_ok]');s=await st();console.log('erreur 2 :',s.lv.msg,'| aide visible :',await p.$$eval('.pvis',e=>e.length));
await p.click('[data-act=lv_back]');await p.click('[data-act=lv_m][data-m=obj]');s=await st();console.log('autre méthode :',s.lv.meth,s.lv.w.kind);
await p.click('[data-act=lv_hint]');s=await st();console.log('indice :',s.lv.msg);
await p.click('[data-act=lv_show]');s=await st();console.log('montre-moi →',s.lv.w.kind);s=await solve('obj');console.log('fini avec aide :',s.fail,await p.$eval('.pmsg',e=>e.innerText),'|',await p.$eval('[data-act=p_next]',e=>e.innerText));
await load('add2',{c:1},3);await p.click('[data-act=lv_m][data-m=pose]');s=await st();await p.fill(`[data-pc="${s.tg.id}"]`,String((+s.tg.ans+1)%10));s=await st();console.log('pose, erreur :',s.lv.msg);
await p.click('[data-act=lv_hint]');s=await st();console.log('pose, indice :',s.lv.msg);
// parcours réel : le premier exercice du CP1 se vit
await p.click('[data-act=p_home]');await p.evaluate(()=>{T.S.pi=null});await p.click('[data-act=p_open]');s=await st();console.log('parcours CP1, exercice 1 :',s.L&&s.L.meths,await p.$eval('#stage',e=>e.innerText.replace(/\s+/g,' ').slice(0,220)));
await p.screenshot({path:__dirname+'/vig/t25-choix.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,12)),errs.length);await b.close()})();
