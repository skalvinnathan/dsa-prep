const fs=require('fs');
const js=['core.js','lessons1.js','lessons2.js','lessons3.js','ui.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
if (/<\/script/i.test(js)) throw new Error('script contains </script');
const body="(function () {\n'use strict';\n"+js+"\n})();";
fs.writeFileSync('bundle.js', body);
const html=fs.readFileSync('shell.html','utf8').replace('/*__SCRIPT__*/', ()=>body);
fs.writeFileSync('../lab/index.html', html);
console.log('wrote', html.length, 'bytes');
