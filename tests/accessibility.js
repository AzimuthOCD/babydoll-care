const FILE='file://'+require('path').resolve(__dirname,'../public/index.html'),SHOTS=require('path').join(__dirname,'shots');require('fs').mkdirSync(SHOTS,{recursive:true});
const {chromium}=require('playwright');const fs=require('fs');
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:780},hasTouch:true})).newPage();
await p.goto(FILE);await p.waitForTimeout(300);
const scan=async label=>{await p.addScriptTag({content:AXE});const r=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','best-practice']});return r.violations.map(v=>`${v.impact} ${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0].target}`)});console.log('--',label);r.forEach(x=>console.log(x))};
await scan('home');
await p.dispatchEvent('.it[data-k="clothes"]','pointerdown',{isPrimary:true});await p.waitForTimeout(300);await scan('clothes');
for(const m of ['bed','car','copy','music','dolls','stickers']){await p.click('#home').catch(()=>{});await p.waitForTimeout(200);await p.dispatchEvent(m==='stickers'?'#starBtn':m==='dolls'?'#dollsBtn':`.it[data-k="${m}"]`,'pointerdown',{isPrimary:true});if(m==='copy')await p.waitForTimeout(3200);await p.waitForTimeout(400);await scan(m)}
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('dollcare2')||'{}');s.stickers=Array(25).fill('⭐');localStorage.setItem('dollcare2',JSON.stringify(s))});await p.reload();await p.waitForTimeout(300);await p.dispatchEvent('#starBtn','pointerdown',{isPrimary:true});await p.waitForTimeout(400);await scan('stickers 2 pages');
await p.click('#home');await p.waitForTimeout(200);await p.focus('#gear');await p.keyboard.press('Enter');await p.waitForTimeout(300);await scan('panel');
await b.close()})();
