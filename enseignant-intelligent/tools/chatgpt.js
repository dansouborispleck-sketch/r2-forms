// Ask ChatGPT (OpenAI API) for a second opinion while designing KITOKO. Design time only: the page never calls it.
// Usage: node tools/chatgpt.js <question.md> [extra files to show it…] > answer.md
// The key is not read here: the network proxy of the cloud environment adds it to requests to api.openai.com.
const fs = require('fs');
// Node's fetch only goes through the environment's HTTPS proxy when NODE_USE_ENV_PROXY is set: start again with it.
if (!process.env.NODE_USE_ENV_PROXY) { const r = require('child_process').spawnSync(process.execPath, ['--no-warnings', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' } }); process.exit(r.status ?? 1); }
const [q, ...files] = process.argv.slice(2);
if (!q) { console.error('usage: node tools/chatgpt.js question.md [fichiers…]'); process.exit(1); }
const model = process.env.CHATGPT_MODEL || 'gpt-5.5';
let input = fs.readFileSync(q, 'utf8');
for (const f of files) input += `\n\n--- Fichier : ${f} ---\n` + fs.readFileSync(f, 'utf8');
const system = "Tu collabores avec Claude sur KITOKO, une application gratuite et sans publicité qui aide les enfants d’Afrique (CP1 → CM2) à résoudre des problèmes de mathématiques, en français, anglais et espagnol. Règles du projet : ne jamais imposer une seule méthode ; pas de calcul « dans la tête » proposé comme méthode ; énoncés courts, concrets, adaptés à la vie en Afrique de l’Ouest ; pas de pronom il/elle pour un enfant dont on ne connaît pas le genre. Tu es le relecteur indépendant : tu relis, tu ne décides pas. Pour une relecture d’exercices, rends la fiche du protocole (chatgpt/PROTOCOLE.md) : pour chaque exercice et chacun des six critères (exactitude mathématique, qualité pédagogique, qualité linguistique, pertinence culturelle, cohérence des réponses, diversité des méthodes), OK / À corriger / À discuter, avec la raison et une proposition précise. Réponds en français, de façon précise et concrète.";
(async () => {
  const r = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer proxy-injected' },
    body: JSON.stringify({ model, instructions: system, input })
  });
  const d = await r.json();
  if (!r.ok) { console.error('Erreur OpenAI :', r.status, JSON.stringify(d.error || d)); process.exit(1); }
  const text = d.output_text || (d.output || []).flatMap(o => o.content || []).filter(c => c.type === 'output_text').map(c => c.text).join('\n');
  process.stdout.write(text + '\n');
})();
