const FILE='file://'+require('path').resolve(__dirname,'../public/index.html'),SHOTS=require('path').join(__dirname,'shots');require('fs').mkdirSync(SHOTS,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const log=[];
const p=await (await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(FILE);await p.waitForTimeout(500);
const pt=async(x,y)=>p.evaluate(([x,y])=>{const s=document.querySelector('#doll'),q=s.createSVGPoint();q.x=x;q.y=y;const r=q.matrixTransform(s.getScreenCTM());return[r.x,r.y]},[x,y]);
const ctr=async sel=>{const r=await p.locator(sel).first().boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
const click=async sel=>{const [a,c]=await ctr(sel);await p.mouse.click(a,c);await p.waitForTimeout(600)};
const go=async m=>{if(await p.locator('#home').isVisible())await click('#home');await click(`.it[data-k="${m}"]`);await p.waitForTimeout(400)};
const spots=()=>p.evaluate(()=>document.querySelectorAll('#doll [id^=d]').length);
const drag=async(sel,x,y,wait=1500)=>{const [a,c]=await ctr(sel);const [tx,ty]=await pt(x,y);await p.mouse.move(a,c);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(a+(tx-a)*i/12,c+(ty+50-c)*i/12);await p.waitForTimeout(16)}await p.waitForTimeout(150);await p.mouse.up();await p.waitForTimeout(wait)};
// scrub: grab from sel, go to (x,y), rub n passes of +/-w svg units
const scrub=async(sel,x,y,w,n,shot)=>{const [a,c]=await ctr(sel);await p.mouse.move(a,c);await p.mouse.down();const [tx,ty]=await pt(x,y);for(let i=1;i<=10;i++){await p.mouse.move(a+(tx-a)*i/10,c+(ty+50-c)*i/10);await p.waitForTimeout(16)}
 const boxDim=await p.evaluate(()=>{const e=document.querySelector('#items .it[data-k=wipe]');return e?getComputedStyle(e).opacity+' '+e.className:'missing '+[...document.querySelectorAll('#items .it')].map(x=>x.dataset.k).join()});
 for(let k=0;k<n;k++){for(const dx of [-w,w]){const [qx,qy]=await pt(x+dx,y+(k%2?8:-8));await p.mouse.move(qx,qy+50,{steps:6});await p.waitForTimeout(20)}if(shot&&k===1)await p.screenshot({path:shot})}
 await p.mouse.up();await p.waitForTimeout(900);return boxDim};
// feed until messy
// she eats one meal per visit, and milk leaves no mess, so visit until a food leaves crumbs on her face
for(let i=0;i<12;i++){await go('feed');const want=await p.evaluate(()=>document.querySelector('#doll').getAttribute('aria-label'));const wi=['Milk','Apple','Banana','Cookie','Broccoli'].findIndex(f=>want.includes(f));if(wi<1)continue;await drag(`.it[data-k="${wi}"]`,200,256,2200);if(await spots()>0)break}
const s0=await spots();console.log('tray',await p.evaluate(()=>[...document.querySelectorAll('#items .it')].map(e=>e.dataset.k+':'+e.className).join(' ')));
await drag('.it[data-k="wipe"]',200,250,900);const s1=await spots();console.log('tray2',await p.evaluate(()=>[...document.querySelectorAll('#items .it')].map(e=>e.dataset.k).join(' ')),await p.evaluate(()=>document.body.dataset.mode));
const box=await scrub('.it[data-k="wipe"]',200,258,60,1,null);const s2=await spots();
const box2=await scrub('.it[data-k="wipe"]',200,258,75,6,SHOTS+'/p-scrub.png');const s3=await spots();
log.push(`face spots: start ${s0}, after plain drop ${s1}, after 1 pass ${s2}, after scrubbing ${s3}; box opacity while dragging ${box}`);
// diaper
await go('diaper');await drag('.it',30,486,1800);const b0=await spots();
await drag('.it[data-k="wipe"]',200,445,800);const b1=await spots();const t1=await p.evaluate(()=>document.querySelector('#items .it').dataset.k);
await scrub('.it[data-k="wipe"]',200,448,50,6,'shots/p-bum.png');const t2=await p.evaluate(()=>document.querySelector('#items .it').dataset.k);
log.push(`diaper smudges ${b0}, after drop ${b1} step=${t1}, after scrub step=${t2}`);
// pacifier
await go('toys');const [px,py]=await pt(336,556);const [mx,my]=await pt(200,258);
await p.mouse.move(px,py);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(px+(mx-px)*i/12,py+(my+50-py)*i/12);await p.waitForTimeout(16)}await p.waitForTimeout(200);await p.screenshot({path:SHOTS+'/p-near.png'});await p.mouse.up();
await p.waitForTimeout(300);await p.screenshot({path:SHOTS+'/p-refuse.png'});
log.push('paci refused: '+await p.evaluate(()=>/No/.test(document.querySelector('#caption').textContent)&&!document.querySelector('#doll').innerHTML.includes('translate(200 258) scale(.6)')));
await p.waitForTimeout(900);await p.screenshot({path:SHOTS+'/p-flex.png'});
log.push('big girl flex: '+/big|strong/i.test(await p.textContent('#caption')));await p.waitForTimeout(2200);
log.push('paci back on floor: '+await p.evaluate(()=>document.querySelector('#doll').innerHTML.includes('rotate(-18) scale(.8 .62)')));
console.log(log.join('\n'));console.log(errs.length?errs.join('\n'):'no errors');await b.close()})();
