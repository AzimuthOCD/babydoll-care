// Runs every browser test against ../public/index.html and checks what each one reports.
const {execFileSync}=require('child_process'),path=require('path');
const tests=[
 ['drag-walkthrough.js',[/iphone feed done, back to home/,/iphone diaper done, back to home/,/iphone care done, back to home/,/ipadL feed done, back to home/,/ipadL diaper done, back to home/,/ipadL care done, back to home/]],
 ['wipes-and-pacifier.js',[/after scrub step=powder/,/paci refused: true/,/big girl flex: true/,/paci back on floor: true/]],
 ['keyboard.js',[/keyboard diaper tray: again/]],
['lint.js',[/lint ok/]],
 ['v5-features.js',[/all passed/]],
 ['v6-features.js',[/all passed/]],
 ['voice.js',[/all passed/]],
 ['accessibility.js',[]]
];
let bad=0;
for(const [f,expect] of tests){let out='',code=0;
 try{out=execFileSync(process.execPath,[path.join(__dirname,f)],{encoding:'utf8',timeout:240000})}catch(e){out=(e.stdout||'')+(e.stderr||'');code=e.status||1}
 const problems=[];if(code)problems.push('exit code '+code);if(!/no errors/.test(out)&&f!=='accessibility.js'&&f!=='lint.js')problems.push('page errors');
 expect.forEach(r=>{if(!r.test(out))problems.push('missing '+r)});
 if(f==='accessibility.js')out.split('\n').filter(l=>l.trim()&&!l.startsWith('--')).forEach(l=>problems.push('axe: '+l));
 if(/^FAIL /m.test(out))problems.push(...out.split('\n').filter(l=>l.startsWith('FAIL ')));
 console.log((problems.length?'FAIL ':'ok   ')+f+(problems.length?'\n  '+problems.join('\n  '):''));bad+=problems.length?1:0}
console.log(bad?`${bad} test file(s) failed`:'all tests passed');process.exit(bad?1:0);
