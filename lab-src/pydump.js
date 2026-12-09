const fs=require('fs');
const src=['core.js','lessons1.js','lessons2.js','lessons3.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
const {LESSONS,runDemo}=new Function(src+'\nreturn {LESSONS,runDemo};')();
LESSONS.forEach(l=>l.demos.forEach((d,k)=>{const v={};d.inputs.forEach(i=>v[i.id]=i.def);const r=runDemo(d,v);fs.writeFileSync('py/'+l.id+'_'+k+'.py',r.code+'\n');}));
const ex=LESSONS.find(l=>l.id==='python-basics').extra.code; fs.writeFileSync('py/cheatsheet.py',ex+'\n');
