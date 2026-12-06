import os
base=os.path.dirname(os.path.abspath(__file__))+'/../'
s=open(base+'index.html').read()
ex=open(base+'tests/examples.js',encoding='utf8').read().split('\n',1)[1].strip()
assert s.count('const EXAMPLES=[];')==1
s=s.replace('const EXAMPLES=[];',ex,1)
t=s.replace("const start=d=>{","window.T={get S(){return S},render,cur,buildPose,plan,computeAll,pid,stepCtx,normDraft,buildEx,repair,normG,buildG,storyG,story,storyOf,vigPrompt,calcLines,barData,reportG,go,say,voxOf,cleanSvg,vigIdx,vigSyms,prompt:PROMPT+formList()};const start=d=>{",1)
open(base+'tests/test.html','w').write(t)
