# Puts i18n/en.json and i18n/es.json into index.html (the page stays one self-contained file).
import json,os,re
base=os.path.dirname(os.path.abspath(__file__))+'/../'
s=open(base+'index.html',encoding='utf8').read()
d={l:json.load(open(base+f'i18n/{l}.json',encoding='utf8')) for l in ('en','es') if os.path.exists(base+f'i18n/{l}.json')}
js=json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
a=s.index('const I18N=')+len('const I18N=');b=s.index(';\nconst MISS=',a)
s=s[:a]+'{/*I18N*/'+js[1:]+s[b:] if len(js)>2 else s[:a]+'{/*I18N*/}'+s[b:]
open(base+'index.html','w',encoding='utf8').write(s)
print({l:len(v) for l,v in d.items()})
