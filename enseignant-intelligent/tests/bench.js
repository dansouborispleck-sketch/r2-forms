// Banc d'essai : envoie chaque énoncé au vrai Claude avec la consigne de la page, puis vérifie l'histoire dans la page.
// Usage : EI_CLAUDE_KEY=... node bench.js [index] [--vig]   (--vig : fait aussi dessiner les vignettes et écrit une planche PNG par énoncé dans tests/vig/)
const {chromium}=require('playwright');const fs=require('fs');
const X=JSON.parse(fs.readFileSync(__dirname+'/bench.json','utf8'));
const KEY=process.env.EI_CLAUDE_KEY||process.env.ANTHROPIC_API_KEY;if(!KEY){console.log('Clé absente (EI_CLAUDE_KEY) : rien n’est envoyé.');process.exit(1)}
const VIG=process.argv.includes('--vig'),ARG=process.argv.slice(2).filter(a=>a!=='--vig')[0];
async function askText(prompt){for(let k=0;k<4;k++){const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},
 body:JSON.stringify({model:'claude-sonnet-5-5',max_tokens:8000,messages:[{role:'user',content:prompt}]})});const j=await r.json();if(r.ok)return j.content.map(c=>c.text||'').join('');if(r.status!==429&&r.status<500)throw new Error(JSON.stringify(j).slice(0,300));await new Promise(f=>setTimeout(f,5000*(k+1)))}throw new Error('API indisponible')}
async function ask(prompt){const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},
 body:JSON.stringify({model:'claude-sonnet-5-5',max_tokens:4000,messages:[{role:'user',content:prompt+'\n\nRéponds uniquement avec l’objet JSON.'}]})});const j=await r.json();if(!r.ok)throw new Error(JSON.stringify(j).slice(0,300));
 const t=j.content.map(c=>c.text||'').join('');return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+__dirname+'/test.html');
const base=await p.evaluate(()=>T.prompt);
for(let i=0;i<X.length;i++){if(ARG!=null&&ARG!=String(i))continue;const txt=X[i];
 let r,errs=null,story;for(let k=0;k<3;k++){const pr=k===0?base+'\n\nÉnoncé :\n"""'+txt+'"""':base+'\n\nÉnoncé :\n"""'+txt+'"""\n\nTa réponse précédente :\n'+JSON.stringify(r).slice(0,6000)+'\n\nL’application n’a pas pu l’utiliser, pour ces raisons :\n- '+errs.join('\n- ')+'\nRelis l’énoncé et renvoie l’objet JSON complet, corrigé.';
  try{r=await ask(pr)}catch(e){console.log(i,'ERREUR API',String(e));break}
  const o=await p.evaluate(([r,txt])=>{const d=T.normDraft(r,txt);if(!d.supported)return{unsup:d.reason};const b=T.buildEx(d);if(!b.ex)return{errs:b.errs};const E=b.ex;window.__E=E;if(E.mode!=='general')return{cast:[E.giver&&E.giver.name,...(E.kids||[]).map(k=>k.name)].filter(Boolean),partage:{fam:E.fam,total:E.total,diff:E.diff,k:E.k,box:E.box&&E.box.plur,objet:E.money?'F':E.item.plur},tasks:[],story:T.story(E).map(l=>l[1]+' : '+l[2])};const C=T.computeAll(E);
   return{cast:(E.cast||[]).map(c=>c.name),tasks:(E.tasks||[]).map((t,j)=>t.title+' → '+C.R[j].main),story:T.storyG(E).map(l=>l[1]+' : '+l[2])}},[r,txt]);
  if(o.errs){errs=o.errs;continue}story=o;break}
 console.log('\n=== '+i+' '+txt);console.log(JSON.stringify(story||{echec:errs},null,1));
 if(VIG&&story){const I=await p.evaluate(()=>T.vigIdx(window.__E));const prompts=await p.evaluate(([I,txt])=>I.map(k=>T.vigPrompt(window.__E,txt,k)),[I,txt]);
  const raw=await Promise.all(prompts.map(pr=>askText(pr).catch(e=>'ERREUR '+e)));
  const res=await p.evaluate(([I,raw])=>{const L=T.storyOf(window.__E);return I.map((k,j)=>({k,line:L[k][1]+' : '+L[k][2],svg:T.cleanSvg(raw[j],k),len:raw[j].length}))},[I,raw]);
  res.forEach(r=>console.log('  vignette',r.k,r.svg?'ok ('+r.svg.length+' car.)':'REJETÉE (réponse '+r.len+' car.)'));
  fs.mkdirSync(__dirname+'/vig',{recursive:true});fs.writeFileSync(__dirname+'/vig/draft'+i+'.json',JSON.stringify({...r,statement:txt}));res.forEach((r,j)=>{if(!r.svg)fs.writeFileSync(__dirname+'/vig/rejet-'+i+'-'+r.k+'.txt',raw[j])});
  const syms=await p.evaluate(()=>T.vigSyms(window.__E));fs.mkdirSync(__dirname+'/vig',{recursive:true});
  const html='<!DOCTYPE html><meta charset="utf-8"><style>body{font:14px sans-serif;margin:10px;width:1000px}h3{margin:4px 0}.g{display:grid;grid-template-columns:1fr 1fr;gap:10px}figure{margin:0}svg.v{width:100%;aspect-ratio:8/5;border:1px solid #999;display:block}figcaption{font-size:13px}</style>'+syms+'<h3>'+i+' — '+txt.replace(/</g,'&lt;')+'</h3><div class="g">'+res.map(r=>'<figure>'+(r.svg?r.svg.replace('<svg','<svg class="v"'):'<p>REJETÉE</p>')+'<figcaption>'+r.k+'. '+r.line.replace(/</g,'&lt;')+'</figcaption></figure>').join('')+'</div>';
  const q=await b.newPage({viewport:{width:1020,height:800}});await q.setContent(html);await q.screenshot({path:__dirname+'/vig/'+i+'.png',fullPage:true});fs.writeFileSync(__dirname+'/vig/'+i+'.html',html);await q.close()}}
await b.close()})();
