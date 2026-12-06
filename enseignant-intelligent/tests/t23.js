// Pays et parcours CP1 : chaque exercice, dans chaque pays et chaque langue, a une bonne réponse parmi les choix ; parcours, erreurs, révisions.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const C=['TG','BJ','CI','SN','CM','GH','XX'];
// 1. génération : 7 pays × 3 langues × 78 exercices × 40 tirages
for(const lang of ['fr','en','es']){const p=await b.newPage({viewport:{width:420,height:900}});p.on('pageerror',e=>errs.push(lang+': '+e.message));
 await p.goto('file://'+__dirname+'/test.html?lang='+lang);await p.waitForTimeout(200);
 const r=await p.evaluate(C=>{const bad=[],F=T.pflat('CP1');let n=0;const texts=new Set();
  for(const c of C){const ok=T.CTRY;}
  return{F:F.length}},C);
 for(const c of C){await p.goto('file://'+__dirname+'/test.html?lang='+lang+'&country='+c);await p.waitForTimeout(150);
  const res=await p.evaluate(()=>{const F=Object.keys(T.PATH).flatMap(g=>T.pflat(g)),bad=[],N={TG:1};let n=0,same=0;const names=(['Ama']);
   F.forEach((e,i)=>{let prev='';for(let s=0;s<40;s++){const R=T.mkR(T.hashS('x|'+i+'|'+s));const it=T.PG[e.type](R,e.o,['Ama','Kofi','Yao']);n++;
    const vals=it.opts.map(o=>String(o.v));if(vals.length<2||vals.length<3&&/^(hear9|place9|round9|dec10|decMul2|divDec|decDiv|frac(Simp|Add)|fr2dec2|pct|discount|scale|speed|triArea|circle|vol|conv4|mean|noise)$/.test(e.type))bad.push([i,e.type,'peu de choix',vals.join(',')]);if(new Set(vals).size!==vals.length)bad.push([i,e.type,'doublon',vals.join(',')]);
    if(it.kind==='order'){if(JSON.stringify([...it.ans].map(String).sort())!==JSON.stringify(vals.slice().sort()))bad.push([i,e.type,'ordre'])}
    else if(!vals.includes(String(it.ans)))bad.push([i,e.type,'réponse absente',it.t,it.ans,vals.join(',')]);
    const all=it.t+' '+it.help+' '+it.why+' '+it.opts.map(o=>o.h).join(' ');if(/undefined|NaN|null|\{\d/.test(all))bad.push([i,e.type,'texte',all.slice(0,160)]);
    if(it.opts.some(o=>typeof o.v==='number'&&o.v<0))bad.push([i,e.type,'négatif']);if(it.t===prev)same++;prev=it.t}});
   return{n,bad:bad.slice(0,6),nbad:bad.length,same,miss:[...T.MISS],g:T.gradeLocal('CP1'),g2:T.gradeLocal('CP2')+' '+T.gradeLocal('CE1')+' '+T.gradeLocal('CE2')+' '+T.gradeLocal('CM1')+' '+T.gradeLocal('CM2'),ctry:T.CTRY,w:[1001,2071,9999,10000,21000,80000,200000,280500,999999,101101].map(T.numW6).join(' / '),w9:[1000000,2000000,21000005,180200000,999999999,101000101].map(T.numW9).join(' / ')}});
  console.log(lang,c,res.g,res.g2,'exercices :',res.n,'| erreurs :',res.nbad,JSON.stringify(res.bad),'| répétitions consécutives :',res.same,'| textes non traduits :',res.miss.length,c==='TG'?res.w+' ## '+res.w9:'',res.miss.slice(0,8).join(' ‖ '))}
 await p.close()}
// 2. parcours dans l'interface (français, Togo)
const p=await b.newPage({viewport:{width:420,height:900},deviceScaleFactor:2});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/test.html?lang=fr&country=TG');await p.waitForTimeout(200);
await p.fill('#kname','Afi');await p.selectOption('#kgrade','CP1');await p.click('[data-act=pk_add]');
console.log('carte :',await p.$eval('.kidc',e=>e.innerText.replace(/\s+/g,' ')));
await p.click('[data-act=p_open]');await p.waitForTimeout(150);await p.screenshot({path:__dirname+'/vig/t23-ex1.png'});
console.log('écran :',await p.$eval('#stage',e=>e.innerText.replace(/\s+/g,' ').slice(0,200)));
const ans=()=>p.evaluate(()=>{const q=T.S.pi;return q.kind==='order'?q.ans.map(String):[String(q.ans)]});
const wrong=()=>p.evaluate(()=>{const q=T.S.pi;return q.opts.map(o=>String(o.v)).find(v=>q.kind==='order'?v!==String(q.ans[0]):v!==String(q.ans))});
const prep=async()=>{const L=await p.evaluate(()=>{const q=T.S.pi;return q.lv?{op:!q.lv.opOk?q.L.op:null,meth:q.lv.meth}:null});if(!L)return false;if(L.op)await p.click(`[data-act=lv_op][data-o="${L.op}"]`);if(!L.meth)await p.click('[data-act=lv_m][data-m=tete]');else if(L.meth!=='tete'){await p.click('[data-act=lv_back]');await p.click('[data-act=lv_m][data-m=tete]')}return true};
const steps=async()=>{for(let g=0;g<40;g++){const q=await p.evaluate(()=>{const q=T.S.pi;if(q.ok||q.fail)return null;const st=q.lv.w.S[q.lv.w.k];return st.dec?String(st.ans/st.dec):st.ans});if(q==null)return;await p.fill('[data-lv=s]',q);await p.click('[data-act=lv_ok]')}};
const right=async()=>{if(await p.evaluate(()=>{const q=T.S.pi;return q.lv&&!q.L.meths.includes('tete')})){await steps();return}if(await prep()){const dc=await p.evaluate(()=>T.S.pi.L.dec);await p.fill('[data-lv=t]',dc?String((await ans())[0]/dc).replace('.',','):(await ans())[0]);await p.click('[data-act=lv_ok]');return}for(const v of await ans())await p.click(`.popt[data-v="${v}"]`)};
const bad=async k=>{if(await p.evaluate(()=>{const q=T.S.pi;return q.lv&&!q.L.meths.includes('tete')})){await p.fill('[data-lv=s]','999');await p.click('[data-act=lv_ok]');return true}if(await prep()){await p.fill('[data-lv=t]',String(+(await ans())[0]+4+k));await p.click('[data-act=lv_ok]');return true}await p.click(`.popt[data-v="${await wrong()}"]`);return false};
const tipOr=()=>p.evaluate(()=>{const q=T.S.pi;return q.lv&&!q.ok&&!q.fail?q.lv.msg:document.querySelector('.pmsg').innerText});
// juste du premier coup
await right();console.log('juste :',await p.$eval('.pmsg',e=>e.innerText),'| état :',await p.evaluate(()=>JSON.stringify(T.pathSt(T.kidNow()))));
await p.click('[data-act=p_next]');
// une erreur, l'aide, puis juste
const t2=await p.evaluate(()=>T.S.pi.t);await bad(0);console.log('erreur 1 :',await tipOr());await p.screenshot({path:__dirname+'/vig/t23-aide.png'});
await right();console.log('après aide :',await p.evaluate(()=>JSON.stringify(T.pathSt(T.kidNow()))));await p.click('[data-act=p_next]');
// deux erreurs : nouvel exercice du même genre, pas d'avance
const t3=await p.evaluate(()=>[T.S.pi.idx,T.S.pi.t]);if(await bad(0)){await bad(1);await p.click('[data-act=lv_show]')}else{
const w2=await p.evaluate(()=>{const q=T.S.pi;return q.opts.map(o=>String(o.v)).find(v=>v!==String(q.ans)&&v!==q.bad)});await p.click(`.popt[data-v="${w2}"]`)}
console.log('échec :',await p.$eval('.pmsg',e=>e.innerText),'| bouton :',await p.$eval('[data-act=p_next]',e=>e.innerText));await p.screenshot({path:__dirname+'/vig/t23-echec.png'});
await p.click('[data-act=p_next]');console.log('variante :',t3,'→',await p.evaluate(()=>[T.S.pi.idx,T.S.pi.t]),JSON.stringify(await p.evaluate(()=>T.pathSt(T.kidNow()))));
// avancer jusqu'au bout en notant les écrans, les révisions
const seen=[],sigs=[];let revs=0;const shots={11:'ordre',20:'formes',27:'ajouter',45:'faire10',50:'batonnets',62:'monnaie',57:'signes',78:'fin'};
for(let k=0;k<200;k++){const q=await p.evaluate(()=>T.S.pi&&{i:T.S.pi.idx,rev:T.S.pi.rev,t:T.S.pi.t});if(!q)break;if(q.rev)revs++;seen.push(q.t);sigs.push(await p.evaluate(()=>T.S.pi.sig));
 if(shots[q.i+1]&&!q.rev){await p.screenshot({path:__dirname+`/vig/t23-${shots[q.i+1]}.png`});delete shots[q.i+1]}
 await right();await p.click('[data-act=p_next]')}
await p.screenshot({path:__dirname+'/vig/t23-fin.png'});
console.log('fini :',await p.$eval('#stage',e=>e.innerText.replace(/\s+/g,' ').slice(0,160)),'| révisions :',revs,'| exercices distincts :',new Set(sigs).size,'/',sigs.length);
await p.click('[data-act=p_map]');await p.screenshot({path:__dirname+'/vig/t23-chemin.png',fullPage:true});await p.click('[data-act=p_map]');
await p.click('[data-act=p_grade]');console.log('CP2 :',await p.$eval('.pwhere',e=>e.innerText),'| grade :',await p.evaluate(()=>T.pathG(T.kidNow())));
const seen2=[],sigs2=[];let revs2=0;const shots2={1:'cp2-dizaines',3:'cp2-du',15:'cp2-saut',19:'cp2-add',38:'cp2-retenue',43:'cp2-sub',49:'cp2-sachets',55:'cp2-partage',63:'cp2-monnaie',67:'cp2-heure',71:'cp2-demie',73:'cp2-regle'};
for(let k=0;k<200;k++){const q=await p.evaluate(()=>T.S.pi&&{i:T.S.pi.idx,rev:T.S.pi.rev,t:T.S.pi.t,sig:T.S.pi.sig});if(!q)break;if(q.rev)revs2++;seen2.push(q.t);sigs2.push(q.sig);
 if(shots2[q.i+1]&&!q.rev){const w=await p.evaluate(()=>!T.S.pi.lv)&&await wrong();if(w&&await p.evaluate(()=>!!T.S.pi.hv||!!T.S.pi.hopts)){await p.click(`.popt[data-v="${w}"]`)}await p.screenshot({path:__dirname+`/vig/t23-${shots2[q.i+1]}.png`});delete shots2[q.i+1]}
 await right();await p.click('[data-act=p_next]')}
console.log('CP2 fini :',await p.$eval('#stage',e=>e.innerText.replace(/\s+/g,' ').slice(0,160)),'| révisions :',revs2,'| exercices distincts :',new Set(sigs2).size,'/',sigs2.length);
console.log('exemples CP2 :\n '+seen2.filter((_,i)=>i%7===0).join('\n '));
await p.click('[data-act=p_grade]');const seen3=[],sigs3=[];const shots3={1:'ce1-blocs',8:'ce1-seq',13:'ce1-compl',20:'ce1-add',27:'ce1-sub',38:'ce1-mul',46:'ce1-div',51:'ce1-rendre',55:'ce1-quart',58:'ce1-duree',63:'ce1-mesure',68:'ce1-etapes'};
for(let k=0;k<200;k++){const q=await p.evaluate(()=>T.S.pi&&{i:T.S.pi.idx,rev:T.S.pi.rev,t:T.S.pi.t,sig:T.S.pi.sig,g:T.S.pi.g});if(!q)break;seen3.push(q.t);sigs3.push(q.sig);
 if(shots3[q.i+1]&&!q.rev){const w=await p.evaluate(()=>!T.S.pi.lv)&&await wrong();if(w&&await p.evaluate(()=>!!T.S.pi.hv)){await p.click(`.popt[data-v="${w}"]`)}await p.screenshot({path:__dirname+`/vig/t23-${shots3[q.i+1]}.png`});delete shots3[q.i+1]}
 await right();await p.click('[data-act=p_next]')}
console.log('CE1 fini :',await p.$eval('#stage',e=>e.innerText.replace(/\s+/g,' ').slice(0,160)),'| exercices distincts :',new Set(sigs3).size,'/',sigs3.length);
console.log('exemples CE1 :\n '+seen3.filter((_,i)=>i%6===0).join('\n '));
await p.click('[data-act=p_grade]');const seen4=[],sigs4=[];const shots4={1:'ce2-lire',3:'ce2-compose',9:'ce2-arrondi',15:'ce2-add',28:'ce2-mul22',32:'ce2-div',38:'ce2-frac',43:'ce2-perim',49:'ce2-duree',61:'ce2-achats',67:'ce2-etapes'};
for(let k=0;k<200;k++){const q=await p.evaluate(()=>T.S.pi&&{i:T.S.pi.idx,rev:T.S.pi.rev,t:T.S.pi.t,sig:T.S.pi.sig});if(!q)break;seen4.push(q.t);sigs4.push(q.sig);
 if(shots4[q.i+1]&&!q.rev){await p.screenshot({path:__dirname+`/vig/t23-${shots4[q.i+1]}.png`});delete shots4[q.i+1]}
 await right();await p.click('[data-act=p_next]')}
console.log('CE2 fini :',await p.$eval('#stage',e=>e.innerText.replace(/\s+/g,' ').slice(0,160)),'| exercices distincts :',new Set(sigs4).size,'/',sigs4.length);
console.log('exemples CE2 :\n '+seen4.filter((_,i)=>i%6===0).join('\n '));
await p.click('[data-act=p_grade]');const seen5=[],sigs5=[];const shots5={1:'cm1-lire',8:'cm1-dixiemes',9:'cm1-cmp',14:'cm1-decadd',20:'cm1-decmul',27:'cm1-div',31:'cm1-fraceq',33:'cm1-fracq',37:'cm1-multiple',43:'cm1-grille',46:'cm1-aire',50:'cm1-angle',57:'cm1-mesure',61:'cm1-duree',67:'cm1-prop'};
for(let k=0;k<200;k++){const q=await p.evaluate(()=>T.S.pi&&{i:T.S.pi.idx,rev:T.S.pi.rev,t:T.S.pi.t,sig:T.S.pi.sig});if(!q)break;seen5.push(q.t);sigs5.push(q.sig);
 if(shots5[q.i+1]&&!q.rev){await p.screenshot({path:__dirname+`/vig/t23-${shots5[q.i+1]}.png`});delete shots5[q.i+1]}
 await right();await p.click('[data-act=p_next]')}
console.log('CM1 fini :',await p.$eval('#stage',e=>e.innerText.replace(/\s+/g,' ').slice(0,160)),'| exercices distincts :',new Set(sigs5).size,'/',sigs5.length);
console.log('exemples CM1 :\n '+seen5.filter((_,i)=>i%5===0).join('\n '));
await p.click('[data-act=p_grade]');const seen6=[],sigs6=[];const shots6={1:'cm2-lire',7:'cm2-dec10',15:'cm2-decmul',19:'cm2-divdec',21:'cm2-decdiv',25:'cm2-fracsimp',31:'cm2-pct',33:'cm2-remise',37:'cm2-echelle',43:'cm2-vitesse',49:'cm2-triangle',51:'cm2-cercle',52:'cm2-disque',55:'cm2-pave',61:'cm2-mesure',67:'cm2-moyenne',68:'cm2-bruit'};
for(let k=0;k<200;k++){const q=await p.evaluate(()=>T.S.pi&&{i:T.S.pi.idx,rev:T.S.pi.rev,t:T.S.pi.t,sig:T.S.pi.sig});if(!q)break;seen6.push(q.t);sigs6.push(q.sig);
 if(shots6[q.i+1]&&!q.rev){await p.screenshot({path:__dirname+`/vig/t23-${shots6[q.i+1]}.png`});delete shots6[q.i+1]}
 await right();await p.click('[data-act=p_next]')}
console.log('CM2 fini :',await p.$eval('#stage',e=>e.innerText.replace(/\s+/g,' ').slice(0,160)),'| exercices distincts :',new Set(sigs6).size,'/',sigs6.length);
console.log('exemples CM2 :\n '+seen6.filter((_,i)=>i%5===0).join('\n '));
await p.click('[data-act=p_map]');
await p.click('[data-act=p_map]');await p.click('[data-act=p_home]');console.log('accueil :',await p.$eval('.kidc',e=>e.innerText.replace(/\s+/g,' ')));
await p.click('[data-act=pk_open]');console.log('carnet :',await p.$eval('.skl',e=>e.innerText.replace(/\s+/g,' ').slice(0,300)));
console.log('exemples :\n '+seen.filter((_,i)=>i%9===0).join('\n '));
// 3. choix de la langue puis du pays, sans réglage enregistré (page réelle)
const q=await b.newPage({viewport:{width:420,height:900},deviceScaleFactor:2});q.on('pageerror',e=>errs.push('vraie page: '+e.message));
await q.goto('file://'+__dirname+'/../index.html');await q.waitForTimeout(200);await q.click('[data-lang=en]');await q.waitForTimeout(100);
console.log('choix du pays :',await q.$eval('#stage',e=>e.innerText.replace(/\s+/g,' ')));await q.screenshot({path:__dirname+'/vig/t23-pays.png'});
await q.click('[data-ctry=GH]');await q.waitForTimeout(200);console.log('drapeau :',await q.$eval('#ctry',e=>e.getAttribute('aria-label')),'| classe proposée :',await q.$eval('#kgrade',e=>e.options[0].text));
await q.fill('#kname','Kwame');await q.click('[data-act=pk_add]');await q.click('[data-act=p_open]');
await q.evaluate(()=>{const st=JSON.parse(localStorage.getItem('kitoko-progress'));return 0});
await q.reload();await q.waitForTimeout(300);await q.click('[data-lang=en]');await q.waitForTimeout(200);console.log('après rechargement :',await q.$eval('#ctry',e=>e.getAttribute('aria-label')),await q.$eval('.kidc',e=>e.innerText.replace(/\s+/g,' ')));
console.log('ERRS',errs);await b.close()})();
