// Partage égal avec reste, groupement au-delà de 100 (paquets de 10), et opérations toujours posées comme en classe.
const {chromium}=require('playwright');
const REST={kind:'partage',supported:true,fam:'egal',statement:'La maîtresse a 26 crayons. Elle les distribue à 4 élèves. Combien chaque élève a-t-il de crayons ? Combien en reste-t-il ?',giver:{name:'LA MAÎTRESSE',g:'f'},kids:[{name:'KOFI',g:'m'},{name:'AMA',g:'f'},{name:'ESSI',g:'f'},{name:'YAO',g:'m'}],total:26,diff:null,k:null,money:false,item:{sing:'crayon',plur:'crayons',kind:'objet',color:'bleu'},place:'ecole',lines:[]};
const EGGS={kind:'partage',supported:true,fam:'groupe',statement:'Un fermier range 150 œufs dans des plateaux de 30. Combien de plateaux remplit-il ?',giver:{name:'LE FERMIER',g:'m'},kids:[],total:150,k:30,box:{sing:'plateau',plur:'plateaux',g:'m'},diff:null,money:false,item:{sing:'œuf',plur:'œufs',kind:'objet',color:'blanc'},place:'marche',lines:[]};
(async()=>{const b=await chromium.launch();const errs=[];
async function open(draft){const p=await b.newPage({viewport:{width:420,height:900}});p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(d=>{window.claude={use:async n=>n==='sample'?{json:async()=>d,limits:async()=>({images:false})}:null}},draft);
 await p.goto('file://'+__dirname+'/test.html');await p.fill('#extext',draft.statement);await p.click('[data-act=read]');await p.waitForTimeout(400);return p}
const pose=async(p,pi)=>{let n=0;for(;n<80;n++){const tg=await p.evaluate(pi=>{const m=T.S.m[pi],ps=m.pose;if(!ps||m.pdone)return null;const P=T.buildPose(ps.op,ps.nums),t=P.seq[ps.k];return{id:t.id,ans:t.ans,multi:!!t.multi}},pi);if(!tg)break;
 await p.fill(`[data-pc="${tg.id}"]`,tg.ans);if(tg.multi&&await p.$(`[data-pc="${tg.id}"]`))await p.press(`[data-pc="${tg.id}"]`,'Enter')}return n};
// 1. 26 crayons pour 4 élèves
let p=await open(REST);console.log('reste : étape',await p.evaluate(()=>[T.S.step,T.S.ex&&T.S.ex.mode,T.S.ex&&T.S.ex.rest,T.S.status]));
console.log(await p.evaluate(()=>T.storyOf(T.S.ex).map(l=>l[1]+' : '+l[2]).join('\n')));
await p.evaluate(()=>{T.S.max=3;T.render()});await p.click('[data-go="3"]');
const give=async(n,z)=>{const ids=await p.evaluate(n=>T.S.m[0].pieces.filter(x=>x.z==='t').slice(0,n).map(x=>x.id),n);for(const id of ids)await p.click(`[data-id="${id}"]`);await p.click(`[data-z="${z}"] .zh b`)};
for(const z of ['k0','k1','k2','k3'])await give(5,z);await p.click('[data-act=check]');console.log('trop tôt :',await p.evaluate(()=>T.S.m[0].msg));
for(const z of ['k0','k1','k2','k3'])await give(1,z);console.log('zones :',await p.evaluate(()=>{const u={};T.S.m[0].pieces.forEach(x=>u[x.z]=(u[x.z]||0)+x.v);return JSON.stringify([u,T.S.m[0].sel])}));await p.click('[data-act=check]');console.log('fini :',await p.evaluate(()=>T.S.m[0].msg));
console.log('lignes :',await p.$$eval('.cl',a=>a.map(x=>x.textContent.trim()+' ['+x.querySelectorAll('input').length+']')));
const els=await p.$$('[data-cb]');const vals=[6,6,6,6,2,6,2];for(let i=0;i<vals.length;i++)await els[i].fill(String(vals[i]));await p.click('[data-act=cchk]');
console.log('calcul :',await p.evaluate(()=>[T.S.m[0].cdone,T.S.m[0].msg]));console.log('cases posées :',await pose(p,0),await p.evaluate(()=>T.S.m[0].msg));
await p.screenshot({path:__dirname+'/vig/t18-reste.png',fullPage:true});
await p.click('.calcp [data-go="4"]');console.log('schéma :',await p.evaluate(()=>[...document.querySelectorAll('.bar .seg')].map(x=>x.textContent).join(' ')),'| défi :',await p.evaluate(()=>T.S.tr&&T.S.tr.text));await p.close();
// 2. 150 œufs en plateaux de 30
p=await open(EGGS);console.log('\nœufs : étape',await p.evaluate(()=>[T.S.step,T.S.ex&&T.S.ex.fam,T.S.ex&&T.S.ex.u,T.S.status]));
await p.evaluate(()=>{T.S.max=3;T.render()});await p.click('[data-go="3"]');console.log('pièces :',await p.evaluate(()=>T.S.m[0].pieces.length),await p.evaluate(()=>document.querySelector('.tip').textContent));
const fill3=async z=>{const ids=await p.evaluate(()=>T.S.m[0].pieces.filter(x=>x.z==='t').slice(0,3).map(x=>x.id));for(const id of ids)await p.click(`[data-id="${id}"]`);await p.click(`[data-z="${z}"] .zh b`)};
await fill3('b0');for(const z of ['b1','b2','b3','b4']){await p.click('[data-act=addbox]');await fill3(z)}
await p.click('[data-act=check]');console.log('fini :',await p.evaluate(()=>T.S.m[0].msg));
const e2=await p.$$('[data-cb]');console.log('cases :',e2.length,await p.$$eval('.cl',a=>a.map(x=>x.textContent.trim())));
const v2=[30,30,30,30,30,5];for(let i=0;i<v2.length;i++)await e2[i].fill(String(v2[i]));await p.click('[data-act=cchk]');console.log('calcul :',await p.evaluate(()=>[T.S.m[0].cdone,T.S.m[0].msg]));
console.log('cases posées :',await pose(p,0),await p.evaluate(()=>T.S.m[0].msg));await p.screenshot({path:__dirname+'/vig/t18-oeufs.png',fullPage:true});await p.close();
// 3. calculs simples : toujours posés
p=await b.newPage({viewport:{width:420,height:900}});p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/test.html');
console.log('\nposé 3+4 :',await p.evaluate(()=>{const P=T.buildPose('+',[3,4]);return[P.seq.length,P.intro,P.seq[0].ask]}));
console.log('posé 8÷2 :',await p.evaluate(()=>{const P=T.buildPose('/',[8,2]);return[P.seq.length,P.done]}));
console.log('posé 15−6 :',await p.evaluate(()=>{const P=T.buildPose('-',[15,6]);return[P.seq.length,P.done]}));
console.log('posé 3×4 :',await p.evaluate(()=>{const P=T.buildPose('*',[3,4]);return[P.seq.length,P.done]}));
console.log('ERRS',errs);await b.close()})();
