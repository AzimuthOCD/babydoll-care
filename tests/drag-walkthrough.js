const FILE='file://'+require('path').resolve(__dirname,'../public/index.html'),SHOTS=require('path').join(__dirname,'shots');require('fs').mkdirSync(SHOTS,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const log=[];
for(const [name,w,h] of [['iphone',390,780],['ipadL',1180,780]]){
const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));
await p.goto(FILE);await p.waitForTimeout(500);
const pt=async(x,y)=>p.evaluate(([x,y])=>{const s=document.querySelector('#doll'),q=s.createSVGPoint();q.x=x;q.y=y;const r=q.matrixTransform(s.getScreenCTM());return[r.x,r.y]},[x,y]);
const ctr=async sel=>{const r=await p.locator(sel).first().boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
const drag=async(sel,x,y,wait=1500)=>{const [a,c]=await ctr(sel);const [tx,ty]=await pt(x,y);await p.mouse.move(a,c);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(a+(tx-a)*i/12,c+(ty+50-c)*i/12);await p.waitForTimeout(16)}await p.waitForTimeout(150);await p.mouse.up();await p.waitForTimeout(wait)};
const scrub0=async()=>{const [a,c]=await ctr('.it[data-k="wipe"]');await p.mouse.move(a,c);await p.mouse.down();const [tx,ty]=await pt(200,250);await p.mouse.move(tx,ty+50,{steps:10});for(let k=0;k<10;k++)for(const dx of [-70,70]){const [qx,qy]=await pt(200+dx,256+(k%2?14:-14));await p.mouse.move(qx,qy+50,{steps:6})}await p.mouse.up()};
const click=async sel=>{const [a,c]=await ctr(sel);await p.mouse.click(a,c);await p.waitForTimeout(600)};
const go=async m=>{if(await p.locator('#home').isVisible())await click('#home');await click(`.it[data-k="${m}"]`);await p.waitForTimeout(400)};
// feed: wrong food refused, wanted food eaten
await go('feed');
const want=await p.evaluate(()=>document.querySelector('#doll').getAttribute('aria-label'));
const foods=['Milk','Apple','Banana','Cookie','Broccoli'];const wi=foods.findIndex(f=>want.includes(f));const wrong=(wi+1)%5;
await drag(`.it[data-k="${wrong}"]`,200,256,1200);const after1=await p.evaluate(()=>document.querySelector('#caption').textContent);
await drag(`.it[data-k="${wi}"]`,200,256,300);await p.screenshot({path:`${SHOTS}/d-${name}-eat.png`});await p.waitForTimeout(2600);
const after2=await p.evaluate(()=>document.querySelector('#caption').textContent);
log.push(`${name} feed want=${foods[wi]} wrongSays="${after1}" afterEat="${after2}"`);
// tap hint
await click(`.it[data-k="wipe"]`);await p.waitForTimeout(1300);
await drag(`.it[data-k="wipe"]`,200,236,2000);
if((await await p.evaluate(()=>document.body.dataset.mode))==='feed'){await scrub0()}
await p.waitForTimeout(4500);log.push(`${name} feed done, back to ${await await p.evaluate(()=>document.body.dataset.mode)}`);
// diaper: drag dirty to bin, then wipe, powder, new diaper
await go('diaper');await p.screenshot({path:`${SHOTS}/d-${name}-diaper0.png`});
await drag('.it',30,486,1600);await p.screenshot({path:`${SHOTS}/d-${name}-diaper1.png`});
{const [a,c]=await ctr('.it[data-k="wipe"]');await p.mouse.move(a,c);await p.mouse.down();const [tx,ty]=await pt(200,448);await p.mouse.move(tx,ty+50,{steps:10});for(let k=0;k<8;k++)for(const dx of [-50,50]){const [qx,qy]=await pt(200+dx,448+(k%2?8:-8));await p.mouse.move(qx,qy+50,{steps:6})}await p.mouse.up();await p.waitForTimeout(1500)}
for(const k of ['powder','on']){await drag(`.it[data-k="${k}"]`,200,440,1800)}
await p.waitForTimeout(3800);log.push(`${name} diaper done, back to ${await await p.evaluate(()=>document.body.dataset.mode)}`);
log.push(`${name} diaper tray=${await p.evaluate(()=>[...document.querySelectorAll('#items .it')].map(e=>e.dataset.k).join())}`);
// care
await go('care');await drag('.it[data-k="tissue"]',200,232,1300);
for(const [x,y] of [[240,152],[238,500],[298,398]]){await drag('.it[data-k="band"]',x,y,1100)}
await p.waitForTimeout(4200);log.push(`${name} care done, back to ${await await p.evaluate(()=>document.body.dataset.mode)}`);
// clothes
await go('clothes');await drag('.it[data-k="o3"]',200,385,900);await click('.tab[data-k="tab:h"]');await drag('.it[data-k="crown"]',200,92,900);await click('.tab[data-k="tab:s"]');await drag('.it[data-k="s:party"]',200,540,900);
await p.screenshot({path:`${SHOTS}/d-${name}-clothes.png`});
// bath
await go('bath');await drag('.it[data-k="duck"]',300,398,900);await drag('.it[data-k="duck"]',90,398,900);await p.screenshot({path:`${SHOTS}/d-${name}-bath.png`});
// toys mid-drag screenshot (hover near)
await go('toys');const tw=await p.evaluate(()=>document.querySelector('#doll').getAttribute('aria-label'));log.push(`${name} toys ${tw}`);
// hair colour
await go('hair');await click('.tab[data-k="tab:c"]');await drag('.it[data-k="hc:5"]',200,118,900);
// teeth
await go('teeth');await drag('.it[data-k="paste"]',200,256,900);
// mid-drag feed screenshot
await go('feed');const [a,c]=await ctr('.it[data-k="0"]');const [tx,ty]=await pt(200,262);await p.mouse.move(a,c);await p.mouse.down();for(let i=1;i<=10;i++){await p.mouse.move(a+(tx-a)*i/10,c+(ty+50-c)*i/10);await p.waitForTimeout(20)}await p.waitForTimeout(500);await p.screenshot({path:`${SHOTS}/d-${name}-hover.png`});await p.mouse.move(a,c);await p.mouse.up();await p.waitForTimeout(600);
}
console.log(log.join('\n'));console.log(errs.length?errs.join('\n'):'no errors');await b.close()})();
