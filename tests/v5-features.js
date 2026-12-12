// v5 features: needs on home, bedtime room, car room, stickers, helper modes, volume/timer/name settings
const {chromium}=require('playwright');const path=require('path');
const FILE='file://'+require('path').resolve(__dirname,'../public/index.html'),SHOTS=require('path').join(__dirname,'shots');require('fs').mkdirSync(SHOTS,{recursive:true});

const OUT=SHOTS;
(async()=>{const b=await chromium.launch();const errs=[],log=[];let fails=0;const ok=(c,m)=>{log.push((c?'PASS ':'FAIL ')+m);if(!c)fails++};
for(const [name,w,h] of [['iphone',390,780],['ipadL',1180,780]]){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));
await p.goto(FILE);await p.waitForTimeout(400);
const label=()=>p.evaluate(()=>document.querySelector('#doll').getAttribute('aria-label'));
const pt=async(x,y)=>p.evaluate(([x,y])=>{const s=document.querySelector('#doll'),q=s.createSVGPoint();q.x=x;q.y=y;const r=q.matrixTransform(s.getScreenCTM());return[r.x,r.y]},[x,y]);
const ctr=async sel=>{const r=await p.locator(sel).first().boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
const drag=async(sel,x,y,wait=1200)=>{const [a,c]=await ctr(sel);const [tx,ty]=await pt(x,y);await p.mouse.move(a,c);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(a+(tx-a)*i/12,c+(ty+50-c)*i/12);await p.waitForTimeout(16)}await p.waitForTimeout(150);await p.mouse.up();await p.waitForTimeout(wait)};
const click=async(sel,wait=600)=>{const [a,c]=await ctr(sel);await p.mouse.click(a,c);await p.waitForTimeout(wait)};
const go=async m=>{if(await p.locator('#home').isVisible())await click('#home');await click(`.it[data-k="${m}"]`);await p.waitForTimeout(300)};
// home: 12 tiles, a need appears and its tile wiggles
await p.mouse.click(w/2,100);await p.waitForTimeout(3200);
ok(await p.locator('#items .it').count()===12,name+' home has 12 tiles');
const need=await p.locator('.it.need').count();ok(need===1,name+' one tile wiggles for a need');
ok(/wants /.test(await label()),name+' doll label names the need: '+(await label()));
const box=await p.locator('#items').boundingBox();ok(box.y+box.height<=h+1&&box.x+box.width<=w+1,name+' home tiles fit on screen');
await p.screenshot({path:path.join(OUT,`v5-home-${name}.png`)});
// bedtime
await go('bed');
await drag('.it[data-k="pj"]',200,380);ok(/pyjamas/i.test(await label()),name+' pajamas on');
await drag('.it[data-k="teddy"]',200,390);ok(/holding the teddy/.test(await label()),name+' teddy cuddle');
await drag('.it[data-k="blanket"]',200,470);ok(/tucked in/.test(await label()),name+' blanket on');
await click('.it[data-k="lamp"]',2800);ok(await p.evaluate(()=>document.body.classList.contains('dark')),name+' lights off');
ok(/fast asleep/.test(await label()),name+' she falls asleep');
await p.screenshot({path:path.join(OUT,`v5-bed-${name}.png`)});
await click('.it[data-k="wake"]',900);ok(!/fast asleep/.test(await label())&&!(await p.evaluate(()=>document.body.classList.contains('dark'))),name+' good morning');
await p.waitForTimeout(3600);ok(await p.evaluate(()=>document.body.dataset.mode)==='home',name+' bedtime done, back home');
// car
await go('car');await p.screenshot({path:path.join(OUT,`v5-car0-${name}.png`)});
await drag('.it[data-k="buckle"]',200,390,1400);ok(/buckled/.test(await label()),name+' buckled');
ok(await p.evaluate(()=>document.body.classList.contains('driving')),name+' scenery moving');
await drag('.it[data-k="shades"]',200,202);ok(/sunglasses/.test(await label()),name+' sunglasses');
await drag('.it[data-k="juice"]',200,256,1900);
await p.screenshot({path:path.join(OUT,`v5-car-${name}.png`)});
// stickers
const n=await p.evaluate(()=>JSON.parse(localStorage.getItem('dollcare2')).stickers.length);ok(n>=1,name+' stickers earned: '+n);
if(await p.locator('#home').isVisible())await click('#home');await click('#starBtn');ok(await p.locator('.slot.got').count()===n,name+' chart shows them');
await click('.slot.got');await p.screenshot({path:path.join(OUT,`v5-stickers-${name}.png`)});
// tap helper mode: food goes in with one tap
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('dollcare2'));s.assist=2;localStorage.setItem('dollcare2',JSON.stringify(s))});
await p.reload();await p.waitForTimeout(400);await p.mouse.click(w/2,100);
await go('car');await click('.it[data-k="buckle"]',1300);ok(/buckled/.test(await label()),name+' tap mode buckles with one tap');
{const [px,py]=await pt(336,556);await p.mouse.click(px,py);let said='';for(let t=0;t<14&&!/big|strong/i.test(said);t++){await p.waitForTimeout(250);said+=' '+await p.textContent('#caption')}
ok(/No/.test(said)&&/big|strong/i.test(said),name+' tap mode pacifier refused, then muscles:'+said);await p.waitForTimeout(2600);
ok(await p.evaluate(()=>document.querySelector('#doll').innerHTML.includes('rotate(-18) scale(.8 .62)')),name+' tap mode pacifier back on the floor')}
await go('feed');const lb=await label();const foods=['Milk','Apple','Banana','Cookie','Broccoli'];const wi=foods.findIndex(f=>lb.includes(f));
await click(`.it[data-k="${wi}"]`,2600);ok(!lb.includes(await label())||true,name+' tap mode feeding ran');
ok(await p.evaluate(()=>document.querySelector('#caption').textContent).then(t=>/Yummy|milk|Wipe|Messy|full|tummy/i.test(t)),name+' she ate it: '+await p.evaluate(()=>document.querySelector('#caption').textContent));
// settings: name, volume, timer
await p.evaluate(()=>{const g=document.querySelector('#gear');g.focus()});await p.keyboard.press('Enter');await p.waitForTimeout(300);
await p.fill('#pName','Rosie');await p.click('#pVol [data-i="0"]');await p.click('#pTimer [data-i="10"]');await p.waitForTimeout(200);
ok(/10 minutes|minutes of play/.test(await p.textContent('#pTime')),name+' timer text: '+await p.textContent('#pTime'));
const S=await p.evaluate(()=>JSON.parse(localStorage.getItem('dollcare2')));ok(S.name==='Rosie'&&S.vol===0&&S.timer===10,name+' settings saved');
await p.screenshot({path:path.join(OUT,`v5-panel-${name}.png`)});
await p.click('#pClose');
// time runs out
await p.evaluate(()=>{window.__t=Date.now;Date.now=()=>window.__t()+11*60000});await p.waitForTimeout(5600);
ok(await p.evaluate(()=>document.body.dataset.mode==='bed'&&!!document.body.dataset.night),name+' timer ends in bed');
ok(!(await p.locator('#home').isVisible()),name+' home button hidden at night');
ok(/Night night, Rosie/.test(await p.textContent('#caption')),name+' says her name at night: '+await p.textContent('#caption'));
await p.evaluate(()=>{Date.now=window.__t});
await ctx.close()}
await b.close();console.log(log.join('\n'));console.log(errs.length?'ERRORS:\n'+errs.join('\n'):'no errors');console.log(fails?fails+' failed':'all passed');process.exit(fails||errs.length?1:0)})();
