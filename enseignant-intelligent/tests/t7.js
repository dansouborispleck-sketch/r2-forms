const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/test.html');
const out=await p.evaluate(()=>{const bad=[];let n=0;const r2=x=>Math.round(x*100)/100;
function rnd(max,dec){const v=Math.floor(Math.random()*max)+1;return dec?r2(v/(dec===1?10:100)):v}
function assemble(P){if(P.kind==='div'){let s='';P.seq.forEach(t=>{if(t.loc.t==='q')s+=t.ans;if(t.loc.t==='virg')s+='.'});return Number(s)}
 const row=P.resRow||P.rows[P.rows.length-1],ix={};P.seq.forEach(t=>ix[t.id]=t.ans);let s='';for(let p=P.pmax;p>=P.pmin;p--){const c=row.cells[p];s+=c?(c.v!=null?c.v:(ix[c.id]??'')):'';}
 let D=-P.pmin;if(P.virg)D=P.virg.at;return Number(s)/10**D}
for(let i=0;i<600;i++){const op=['+','-','*','/'][i%4];let nums;
 if(op==='+')nums=[rnd(99999,i%3===0?2:0),rnd(9999,i%5===0?1:0),...(i%7===0?[rnd(999)]:[])];
 if(op==='-'){const a=rnd(999999,i%3===0?2:0),c=rnd(a*100)/100;nums=[a,r2(Math.min(a,i%2?Math.floor(c):c))];if(!(nums[1]>0))continue}
 if(op==='*')nums=[rnd(9999,i%3===0?1:0),rnd(i%2?9:999,i%5===0?1:0)];
 if(op==='/'){const q=rnd(9999,i%3===0?2:0),d=rnd(i%2?9:99);nums=[r2(q*d),d];if(Math.abs(r2(nums[0]/d)-q)>1e-9)continue}
 const want=r2(nums.reduce((a,b)=>op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:a/b));
 try{const P=T.buildPose(op,nums),got=assemble(P);n++;if(Math.abs(got-want)>1e-6||P.seq.some(t=>t.ans===undefined||t.ans==='NaN'))bad.push([op,nums,want,got])}catch(e){bad.push([op,nums,String(e)])}}
return{n,bad:bad.slice(0,8),nb:bad.length}});
console.log(JSON.stringify(out));console.log(errs);await b.close()})();
