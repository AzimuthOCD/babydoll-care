// Lint: pulls the app script out of index.html and checks it with ESLint for undefined names and other slips.
const fs=require('fs'),path=require('path'),{ESLint}=require('eslint');
const html=fs.readFileSync(path.resolve(__dirname,'../public/index.html'),'utf8');
const src=html.match(/<script>([\s\S]*)<\/script>/)[1];
const g=['window','document','navigator','localStorage','location','performance','requestAnimationFrame','setTimeout','clearTimeout','setInterval','clearInterval','matchMedia','addEventListener','speechSynthesis','SpeechSynthesisUtterance','fetch','caches','queueMicrotask','console','URLSearchParams','innerWidth','innerHeight'];
(async()=>{const es=new ESLint({overrideConfigFile:true,overrideConfig:{files:['**/*.js'],languageOptions:{ecmaVersion:2023,sourceType:'script',globals:Object.fromEntries(g.map(k=>[k,'readonly']))},
 rules:{'no-undef':'error','no-redeclare':'error','no-dupe-keys':'error','no-unreachable':'error','no-self-assign':'error','no-dupe-else-if':'error','no-unused-vars':['warn',{args:'none'}]}}});
const [r]=await es.lintText(src,{filePath:'app.js'});const errs=r.messages.filter(m=>m.severity===2);
errs.forEach(m=>console.log(`FAIL line ${m.line}: ${m.message}`));console.log(errs.length?errs.length+' lint errors':`lint ok (${r.warningCount} warnings)`);process.exit(errs.length?1:0)})();
