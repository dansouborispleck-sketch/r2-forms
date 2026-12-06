import os
base=os.path.dirname(os.path.abspath(__file__))+'/../'
s=open(base+'index.html').read()
ex=open(base+'tests/examples.js',encoding='utf8').read().split('\n',1)[1].strip()
assert s.count('const EXAMPLES=[];')==1
s=s.replace('const EXAMPLES=[];',ex,1)
t=s.replace("const start=d=>{","window.T={get S(){return S},render,cur,buildPose,plan,computeAll,pid,stepCtx,normDraft,buildEx,repair,normG,buildG,storyG,story,storyOf,vigPrompt,calcLines,barData,reportG,go,say,voxOf,cleanSvg,vigIdx,vigSyms,get prompt(){return PROMPT+formList()+LNOTE()},get LANG(){return LANG},MISS,get PROG(){return PROG},weekMsg,skillState,kidNow,PG,pflat,pathSt,mkR,hashS,get CTRY(){return CTRY},gradeLocal,PATH,numW,numW3,numW4,numW6,numW9,pathG,get ACT(){return ACT},plPos,plItem,lvNew,lvVal,lvStart,buildPose};const start=d=>{",1)
# the test page starts at once, in French unless ?lang= says otherwise
o="if(['fr','en','es'].includes(l))boot(l);else chooseLang()"
assert t.count(o)==1
t=t.replace(o,"boot(['fr','en','es'].includes(l)?l:'fr')",1)
open(base+'tests/test.html','w').write(t)
