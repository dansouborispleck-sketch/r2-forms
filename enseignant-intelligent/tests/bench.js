// Banc d'essai : envoie chaque énoncé au vrai Claude avec la consigne de la page, puis vérifie l'histoire dans la page.
// Usage : ANTHROPIC_API_KEY=... node bench.js [index]
const {chromium}=require('playwright');const fs=require('fs');
const X=JSON.parse(fs.readFileSync(__dirname+'/bench.json','utf8'));
const KEY=process.env.EI_CLAUDE_KEY||process.env.ANTHROPIC_API_KEY;if(!KEY){console.log('Clé absente (EI_CLAUDE_KEY) : rien n’est envoyé.');process.exit(1)}
async function ask(prompt){const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},
 body:JSON.stringify({model:'claude-sonnet-5-5',max_tokens:4000,messages:[{role:'user',content:prompt+'\n\nRéponds uniquement avec l’objet JSON.'}]})});const j=await r.json();if(!r.ok)throw new Error(JSON.stringify(j).slice(0,300));
 const t=j.content.map(c=>c.text||'').join('');return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+__dirname+'/test.html');
const base=await p.evaluate(()=>T.prompt);
for(let i=0;i<X.length;i++){if(process.argv[2]!=null&&process.argv[2]!=String(i))continue;const txt=X[i];
 let r,errs=null,story;for(let k=0;k<3;k++){const pr=k===0?base+'\n\nÉnoncé :\n"""'+txt+'"""':base+'\n\nÉnoncé :\n"""'+txt+'"""\n\nTa réponse précédente :\n'+JSON.stringify(r).slice(0,6000)+'\n\nL’application n’a pas pu l’utiliser, pour ces raisons :\n- '+errs.join('\n- ')+'\nRelis l’énoncé et renvoie l’objet JSON complet, corrigé.';
  try{r=await ask(pr)}catch(e){console.log(i,'ERREUR API',String(e));break}
  const o=await p.evaluate(([r,txt])=>{const d=T.normDraft(r,txt);if(!d.supported)return{unsup:d.reason};const b=T.buildEx(d);if(!b.ex)return{errs:b.errs};const E=b.ex;if(E.mode!=='general')return{cast:[E.giver&&E.giver.name,...(E.kids||[]).map(k=>k.name)].filter(Boolean),tasks:[],story:T.story(E).map(l=>l[1]+' : '+l[2])};const C=T.computeAll(E);
   return{cast:(E.cast||[]).map(c=>c.name),tasks:(E.tasks||[]).map((t,j)=>t.title+' → '+C.R[j].main),story:T.storyG(E).map(l=>l[1]+' : '+l[2])}},[r,txt]);
  if(o.errs){errs=o.errs;continue}story=o;break}
 console.log('\n=== '+i+' '+txt);console.log(JSON.stringify(story||{echec:errs},null,1))}
await b.close()})();
