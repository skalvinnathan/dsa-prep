const fs=require('fs');
const src=['core.js','lessons1.js','lessons2.js','lessons3.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
const {LESSONS,runDemo}=new Function(src+'\nreturn {LESSONS,runDemo,pyr};')();
const pyr=new Function(src+'\nreturn pyr;')();
const R=n=>Math.floor(Math.random()*n);
const byId=Object.fromEntries(LESSONS.map(l=>[l.id,l]));
const gens={
 'hashing/1':()=>({nums:Array.from({length:2+R(8)},()=>R(40)-20).join(','),target:String(R(40)-20)}),
 'sliding-window/0':()=>({s:Array.from({length:1+R(13)},()=>'abcd'[R(4)]).join('')}),
 'stack/0':()=>({s:Array.from({length:1+R(10)},()=>'()[]{}'[R(6)]).join('')}),
 'binary-search/0':()=>({nums:Array.from({length:1+R(13)},()=>R(50)).join(','),target:String(R(50))}),
 'sorting/0':()=>({nums:Array.from({length:1+R(9)},()=>R(50)).join(',')}),
 'dp/0':()=>({coins:Array.from({length:1+R(3)},()=>1+R(9)).join(','),amount:String(R(21))}),
 'graphs-dfs/0':()=>{const r=1+R(6),c=1+R(6);return {grid:Array.from({length:r},()=>Array.from({length:c},()=>R(2)).join('')).join('\n')}},
 'graphs-bfs/0':()=>{const r=2+R(5),c=2+R(5);const g=Array.from({length:r},()=>Array.from({length:c},()=>R(4)?'.':'#'));g[0][0]='S';g[r-1][c-1]='E';return {grid:g.map(x=>x.join('')).join('\n')}},
 'intervals/0':()=>({iv:Array.from({length:1+R(7)},()=>{const a=R(30);return a+'-'+(a+R(8))}).join(', ')}),
 'bst/1':()=>({tree:Array.from({length:1+R(9)},(_, i)=>i&&R(4)===0?'None':String(R(20))).join(', ')}),
 'heap/0':()=>{const n=1+R(9);return {vals:Array.from({length:n},()=>R(60)).join(','),pops:String(R(n+1))}},
 'backtracking/0':()=>({nums:Array.from({length:1+R(3)},()=>R(9)).join(',')}),
 'trees/1':()=>({tree:Array.from({length:1+R(9)},(_, i)=>i&&R(4)===0?'None':String(R(20))).join(', ')}),
};
const out=[];
Object.entries(gens).forEach(([key,g])=>{const [id,k]=key.split('/');const d=byId[id].demos[+k];
 for(let t=0;t<25;t++){const v={};d.inputs.forEach(i=>v[i.id]=i.def);Object.assign(v,g());let r;try{r=runDemo(d,v);}catch(e){continue;}
  let exp=r.result; if(id==='heap') exp=exp.popped;
  const f='pyr/'+id+'_'+t+'.py'; fs.writeFileSync(f,r.code+'\n'); out.push([f,pyr(exp)]);}});
fs.writeFileSync('pyr/expect.json',JSON.stringify(out));
