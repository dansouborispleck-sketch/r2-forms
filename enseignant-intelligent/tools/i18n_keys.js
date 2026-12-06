// Lists every $t`…` text of index.html (French key) with a bit of surrounding code, for the translators.
// Usage: node tools/i18n_keys.js > /tmp/keys.json
const acorn=require('acorn'),walk=require('acorn-walk'),fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');const a=html.indexOf('<script>')+8,b=html.indexOf('</script>',a);const src=html.slice(a,b);
const ast=acorn.parse(src,{ecmaVersion:2022,ranges:true});const keys=new Map();
walk.full(ast,n=>{if(n.type!=='TaggedTemplateExpression'||n.tag.type!=='Identifier'||n.tag.name!=='$t')return;
 const k=n.quasi.quasis.map((x,i)=>(i?'{'+(i-1)+'}':'')+x.value.cooked).join('');
 if(!keys.has(k))keys.set(k,{key:k,ctx:src.slice(Math.max(0,n.range[0]-140),n.range[0]).replace(/\s+/g,' ')+' ⟦…⟧ '+src.slice(n.range[1],n.range[1]+80).replace(/\s+/g,' '),vals:n.quasi.expressions.map(e=>src.slice(e.range[0],e.range[1]).slice(0,80))})});
process.stdout.write(JSON.stringify([...keys.values()]));
