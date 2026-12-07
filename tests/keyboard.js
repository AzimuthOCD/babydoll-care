const FILE='file://'+require('path').resolve(__dirname,'../public/index.html'),SHOTS=require('path').join(__dirname,'shots');require('fs').mkdirSync(SHOTS,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(FILE);await p.waitForTimeout(400);
await p.focus('.it[data-k="diaper"]');await p.keyboard.press('Enter');await p.waitForTimeout(600);
for(let i=0;i<4;i++){await p.focus('#items .it');await p.keyboard.press('Enter');await p.waitForTimeout(1900)}
console.log('keyboard diaper tray:',await p.evaluate(()=>[...document.querySelectorAll('#items .it')].map(e=>e.dataset.k).join()));
console.log(errs.length?errs.join('\n'):'no errors');await b.close()})();
