// Langues : une séance complète en anglais et en espagnol sur de vrais énoncés (service de lecture réel, réponses mises en cache),
// puis recherche de textes restés en français. Usage : EI_CLAUDE_KEY=… node tests/t21.js [en|es]
const {chromium}=require('playwright');const fs=require('fs'),crypto=require('crypto');
const KEY=process.env.EI_CLAUDE_KEY;const CF=__dirname+'/t21-cache.json';const CACHE=fs.existsSync(CF)?JSON.parse(fs.readFileSync(CF)):{};
async function ask(prompt){const h=crypto.createHash('sha1').update(prompt).digest('hex');if(CACHE[h])return CACHE[h];if(!KEY)throw new Error('EI_CLAUDE_KEY manquante');
 for(let k=0;k<4;k++){const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},body:JSON.stringify({model:'claude-sonnet-5-5',max_tokens:8000,messages:[{role:'user',content:prompt}]})});const j=await r.json();
  if(r.ok){const t=j.content.map(c=>c.text||'').join('');CACHE[h]=t;fs.writeFileSync(CF,JSON.stringify(CACHE));return t}if(r.status!==429&&r.status<500)throw new Error(JSON.stringify(j).slice(0,300));await new Promise(s=>setTimeout(s,3000*(k+1)))}throw new Error('API')}
const bridge=()=>{const f=async(pr)=>({text:await window.__ask(pr),truncated:false});f.json=async(pr)=>{const t=await window.__ask(pr+'\n\nRéponds uniquement avec l’objet JSON.');return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))};f.limits=async()=>({images:false});window.claude={use:async n=>n==='sample'?f:null}};
const X={en:['Afi buys 6 mangoes at 250 F each. She pays with a 2,000 F note. How much change does she get?','Mum left home at 9:20 and came back at 17:45. How long was she away?','The teacher has 26 pencils. She shares them equally among 4 pupils. How many pencils does each pupil get? How many are left?'],
 es:['Afi compra 6 mangos a 250 F cada uno. Paga con un billete de 2 000 F. ¿Cuánto le devuelven?','Mamá salió de casa a las 9 h 20 min y volvió a las 17 h 45 min. ¿Cuánto tiempo estuvo fuera?','La maestra tiene 26 lápices. Los reparte por igual entre 4 alumnos. ¿Cuántos lápices recibe cada alumno? ¿Cuántos sobran?']};
const FRW='le|les|des|du|est|une|avec|pour|dans|Combien|Bravo pour|Réécoute|Tâche|Écris|chiffre|trouvé|histoire|reste|Vérifie|Oui|Valider|il y a|on|nous|vous|chaque|fois';
const FR={en:new RegExp('\\b('+FRW+'|la|parts?)\\b|[éèêàùçœ]'),es:new RegExp('(^|[^\\wáéíóúñ])('+FRW+')(?![\\wáéíóúñ])|[èêàùçœ’]')};
(async()=>{const b=await chromium.launch();const errs=[];
for(const L of (process.argv[2]?[process.argv[2]]:['en','es'])){
 const ctx=await b.newContext({viewport:{width:420,height:900}});
 for(const [xi,x] of X[L].entries()){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(L+': '+e.message));await p.exposeFunction('__ask',ask);await p.addInitScript(bridge);
  await p.goto('file://'+__dirname+'/test.html?lang='+L);await p.waitForTimeout(300);const seen=[];const grab=async tag=>{const t=await p.evaluate(()=>document.querySelector('#stage').innerText);seen.push(...t.split('\n').map(s=>s.trim()).filter(Boolean).map(s=>tag+' | '+s))};
  await p.fill('#extext',x);await grab('accueil');await p.click('[data-act=read]');await p.waitForFunction(()=>T.S.step===1||(!T.S.busy&&T.S.status),null,{timeout:240000});
  const st=await p.evaluate(()=>[T.S.step,T.S.status,T.S.ex&&T.S.ex.mode]);console.log(`\n[${L}] ${x}\n → étape ${st[0]} ${st[2]||''} ${st[0]?'':st[1]}`);if(!st[0]){await p.close();continue}
  const n=await p.evaluate(()=>T.storyOf(T.S.ex).length);for(let i=0;i<n;i++){await grab('histoire');if(i<n-1)await p.click('[data-act=next]')}
  console.log(' histoire :',(await p.evaluate(()=>T.storyOf(T.S.ex).map(l=>l[1]+': '+l[2]))).join(' / '));
  await p.click('[data-act=ready]');await p.waitForTimeout(200);let first=true;
  for(let k=0;k<8;k++){const q=await p.evaluate(()=>{const Q=T.S.Q[T.S.q];return Q?{ans:Q.ans,opts:Q.opts,multi:!!Q.multi}:null});if(!q)break;await grab('comprendre');
   if(first&&!q.multi){const w=q.opts.findIndex(o=>!q.ans.includes(o));if(w>=0){await p.click(`[data-opt="${w}"]`);await p.waitForTimeout(100);await grab('erreur');if(xi===0)await p.screenshot({path:__dirname+`/vig/t21-${L}-rappel.png`,fullPage:true})}first=false}
   for(const a of q.ans)await p.click(`[data-opt="${q.opts.indexOf(a)}"]`);if(q.multi)await p.click('[data-act=valid]');await p.waitForTimeout(80)}
  await grab('comprendre-fin');await p.evaluate(()=>{T.S.max=Math.max(T.S.max,3);T.render()});await p.click('[data-go="3"]');await p.waitForTimeout(200);
  const general=st[2]==='general';
  if(general){for(let i=0;i<150;i++){const s=await p.evaluate(()=>{const c=T.cur(0);if(c.m.done)return{end:1};if(c.ts.done)return{next:1};if(c.t.type==='duration'&&!c.ts.meth)return{meth:1};
    if(c.ts.pose){const P=T.buildPose(c.ts.pose.op,c.ts.pose.nums),t=P.seq[c.ts.pose.k];return{pc:t.id,ans:t.ans,multi:!!t.multi}}
    if(c.t.type==='calc'){const X=T.stepCtx(c.E,c.ti,c.C,c.ts);return c.ts.phase==='op'?{op:X.s.op}:{ri:X.r}}const P=T.plan(c.E,c.ti,c.C,c.ts.meth),q=P[c.ts.pi];return{f:q.fields.map(f=>f.ans)}});
    if(i%3===0)await grab('chercher');if(s.end)break;if(s.next){await p.click('[data-act=nexttask]');continue}if(s.meth){await p.click('[data-m="col"]');await grab('méthodes');continue}
    if(s.op){await p.click(`[data-op="${s.op}"]`);continue}if(s.pc){await p.fill(`[data-pc="${s.pc}"]`,s.ans);if(s.multi&&await p.$(`[data-pc="${s.pc}"]`))await p.press(`[data-pc="${s.pc}"]`,'Enter');continue}
    if(s.ri!=null){await p.fill('#ri',String(s.ri));await p.click('[data-act=res]');continue}for(let j=0;j<s.f.length;j++)await p.fill('#pf'+j,String(s.f[j]));await p.click('[data-act=part]')}
   await grab('chercher-fin');await p.screenshot({path:__dirname+`/vig/t21-${L}-${xi}-fin.png`,fullPage:true});await p.click('.go[data-go]').catch(()=>{})}
  else{for(let h=0;h<5;h++)await p.click('[data-act=hint]').catch(()=>{});await p.click('[data-act=check]');await grab('plateau');
   for(const id of await p.evaluate(()=>[...document.querySelectorAll('[data-cb]')].map(e=>e.dataset.cb))){const v=await p.evaluate(id=>{const [l,i]=id.split('-').map(Number);const ln=T.calcLines(T.S.ex,T.S.m[0])[l];return ln.opt?'':ln.toks[i].e},id);await p.fill(`[data-cb="${id}"]`,String(v))}
   await p.click('[data-act=cchk]');await grab('calcul');
   for(let n2=0;n2<80;n2++){const tg=await p.evaluate(()=>{const m=T.S.m[0],ps=m.pose;if(!ps||m.pdone)return null;const P=T.buildPose(ps.op,ps.nums),t=P.seq[ps.k];return{id:t.id,ans:t.ans,multi:!!t.multi}});if(!tg)break;await p.fill(`[data-pc="${tg.id}"]`,tg.ans);if(tg.multi&&await p.$(`[data-pc="${tg.id}"]`))await p.press(`[data-pc="${tg.id}"]`,'Enter')}
   await grab('posé');await p.screenshot({path:__dirname+`/vig/t21-${L}-${xi}-plateau.png`,fullPage:true});await p.click('.calcp [data-go="4"]').catch(()=>{})}
  await p.waitForTimeout(200);await grab('schéma');await p.evaluate(()=>{T.S.max=6;T.render()});await p.click('[data-go="5"]').catch(()=>{});await grab('défi');await p.click('[data-go="6"]').catch(()=>{});await grab('bilan');
  const miss=await p.evaluate(()=>[...T.MISS]);const sus=[...new Set(seen)].filter(s=>FR[L].test(s.split(' | ')[1]));
  console.log(' manquants :',miss.length,miss.slice(0,15));console.log(' suspects :',sus.length);sus.slice(0,40).forEach(s=>console.log('   ',s.slice(0,160)));await p.close()}
 await ctx.close()}
console.log('ERRS',errs);await b.close()})();
