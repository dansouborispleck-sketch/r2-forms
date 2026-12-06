// Translates the missing texts of index.html into English and Spanish, with checks. Needs EI_CLAUDE_KEY.
// Usage: node tools/i18n_translate.js [en|es]   (then: python3 tools/i18n_build.py)
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const KEY=process.env.EI_CLAUDE_KEY;if(!KEY)throw new Error('EI_CLAUDE_KEY manquante');
const keys=JSON.parse(execFileSync('node',[path.join(__dirname,'i18n_keys.js')],{maxBuffer:1<<26}).toString());
const NAME={en:'English (simple international English)',es:'Spanish (neutral Latin-American Spanish, "tú" for the child, "ustedes" for several people, never "vosotros")'};
const GLOSS={en:`poser l’opération (comme en classe) = set out the operation in columns (as in class); la retenue = the carry; abaisser = bring down; le quotient = the quotient; le reste = the remainder; le dividende = the dividend; le diviseur = the divisor; une part = a share; partager = share; ranger par paquets = group into packs; la table (where objects lie) = the table; LUMI, la luciole = LUMI the firefly; le bilan pour l’adulte = the report for the adult; un indice = a hint; Valider = Check; Vérifier = Check; la tâche = the task; la durée = the duration; les bonds = the jumps; la grande aiguille = the minute hand; la petite aiguille = the hour hand; casser 1 heure = break 1 hour into minutes; le défi = the challenge; énoncé = word problem; F CFA stays F CFA.`,
es:`poser l’opération (comme en classe) = plantear la operación en columnas (como en clase); la retenue = la llevada; abaisser = bajar; le quotient = el cociente; le reste = el resto; le dividende = el dividendo; le diviseur = el divisor; une part = una parte; partager = repartir; ranger par paquets = agrupar en paquetes; la table (where objects lie) = la mesa; LUMI, la luciole = LUMI, la luciérnaga; le bilan pour l’adulte = el informe para el adulto; un indice = una pista; Valider = Comprobar; Vérifier = Comprobar; la tâche = la tarea; la durée = la duración; les bonds = los saltos; la grande aiguille = el minutero; la petite aiguille = la aguja de las horas; casser 1 heure = romper 1 hora en minutos; le défi = el reto; énoncé = problema; F CFA stays F CFA.`};
const OUT=l=>path.join(__dirname,'../i18n/'+l+'.json');
const ph=s=>(s.replace(/\{(\d+)\|[^|}]*\|[^}]*\}/g,'{$1}').match(/\{\d+\}/g)||[]).sort().join();
const skel=s=>(s.match(/<[^>]*>/g)||[]).map(t=>t.replace(/\b(aria-label|title|placeholder|alt)="[^"]*"/g,'$1=""')).join('');
const nums=s=>(s.replace(/\{\d+\}/g,'').match(/\d+/g)||[]).sort().join();
const sp=s=>[/^\s/.test(s),/\s$/.test(s)].join();
function check(k,t){if(typeof t!=='string')return'missing';if(ph(k)!==ph(t))return'placeholders';if(skel(k)!==skel(t))return'html';if(nums(k)!==nums(t))return'numbers';if(sp(k)!==sp(t))return'spaces';return null}
async function ask(prompt){for(let k=0;k<5;k++){try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},body:JSON.stringify({model:'claude-sonnet-5-5',max_tokens:16000,messages:[{role:'user',content:prompt}]})});const j=await r.json();if(r.ok){const t=j.content.map(c=>c.text||'').join('');return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}if(r.status!==429&&r.status<500)throw new Error(JSON.stringify(j).slice(0,200))}catch(e){if(k===4)throw e}await new Promise(s=>setTimeout(s,4000*(k+1)))}}
function prompt(l,batch,notes){return `You translate the interface of KITOKO, a maths app for primary-school children (8–11 years old) in West Africa, from French into ${NAME[l]}.
Each item is a French text from the app's JavaScript. {0}, {1}… are values inserted by the code (numbers, names, words, or small French grammar pieces that the code also translates). The "code" field shows the surrounding source (the text is at ⟦…⟧) and "vals" the code of each inserted value: use them to understand fragments.
Rules:
- Short, simple, warm words for a child. Same meaning, same tone. Keep emojis.
- Keep every {n} exactly once; you may move them to fit the grammar.
- Keep HTML tags and attributes exactly; translate only the visible text and the values of aria-label, title, placeholder, alt.
- Keep numbers, math symbols (+ − × ÷ = ≈ …), units (h, min, m, km, kg, F, F CFA) and names in CAPITALS (KOFI, LUMI, KITOKO) unchanged.
- Keep leading and trailing spaces exactly. A fragment stays a fragment that fits the same place in the sentence.
- Where French adds a plural "s" through a value (e.g. "tâche{1}"), keep that structure if it works in ${l==='en'?'English':'Spanish'}.
- Glossary: ${GLOSS[l]}
${notes||''}
Answer with one JSON object only: {"<id>": "<translation>", …} for every id.

Items:
${JSON.stringify(Object.fromEntries(batch.map((x,i)=>[i,{fr:x.key,code:x.ctx,vals:x.vals}])))}`}
(async()=>{for(const l of (process.argv[2]?[process.argv[2]]:['en','es'])){
 const dict=fs.existsSync(OUT(l))?JSON.parse(fs.readFileSync(OUT(l),'utf8')):{};
 let todo=keys.filter(x=>dict[x.key]==null);console.log(l,'à traduire',todo.length);
 for(let round=0;round<3&&todo.length;round++){const B=round?8:40,batches=[];for(let i=0;i<todo.length;i+=B)batches.push(todo.slice(i,i+B));
  const bad=[];let done=0;
  const work=async b=>{let r;try{r=await ask(prompt(l,b,round?'Be extra careful: a previous attempt broke a placeholder, an HTML tag, a number or the leading/trailing spaces.':''))}catch(e){console.log('erreur',e.message);bad.push(...b);return}
   b.forEach((x,i)=>{const t=r[i],e=check(x.key,t);if(e){bad.push(x);if(round===2)console.log('  rejeté ('+e+') :',x.key.slice(0,70),'→',String(t).slice(0,70))}else dict[x.key]=t});
   done++;if(done%5===0)console.log(' ',l,done,'/',batches.length);fs.writeFileSync(OUT(l),JSON.stringify(dict,null,1))};
  const q=[...batches];await Promise.all(Array.from({length:6},async()=>{while(q.length)await work(q.shift())}));
  todo=bad}
 // keys no longer in the page are dropped
 const live=new Set(keys.map(x=>x.key));for(const k of Object.keys(dict))if(!live.has(k))delete dict[k];
 fs.writeFileSync(OUT(l),JSON.stringify(dict,null,1));console.log(l,'fini :',Object.keys(dict).length,'textes, manquants',keys.filter(x=>dict[x.key]==null).length)}})();
