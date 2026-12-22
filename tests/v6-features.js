// v6 features: body taps, peekaboo, copy me, singing back, popping, rocking to sleep, routine path, surprises, needs over time, room timers
const {chromium}=require('playwright');const path=require('path');
const FILE='file://'+path.resolve(__dirname,'../public/index.html')+'?seed=7',SHOTS=path.join(__dirname,'shots');require('fs').mkdirSync(SHOTS,{recursive:true});
(async()=>{const b=await chromium.launch();const errs=[],log=[];let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
for(const [name,w,h] of [['iphone',390,780],['ipadL',1180,780]]){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));
await p.goto(FILE);await p.waitForTimeout(400);
const ev=(f,a)=>p.evaluate(s=>window.__ev(s),`(${f})(${JSON.stringify(a)})`),cap=()=>p.textContent('#caption'),mode=()=>ev(()=>document.body.dataset.mode);
const pt=async(x,y)=>ev(([x,y])=>{const s=document.querySelector('#doll'),q=s.createSVGPoint();q.x=x;q.y=y;const r=q.matrixTransform(s.getScreenCTM());return[r.x,r.y]},[x,y]);
const tapAt=async(x,y,wait=500)=>{const [a,c]=await pt(x,y);await p.mouse.click(a,c);await p.waitForTimeout(wait)};
const click=async(sel,wait=600)=>{const r=await p.locator(sel).first().boundingBox();await p.mouse.click(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(wait)};
const go=async m=>{if(await p.locator('#home').isVisible())await click('#home');await click(`.it[data-k="${m}"]`);await p.waitForTimeout(300)};
const calm=()=>ev(()=>{clearTimeout(needT);st.busy=false;hush()});
await p.mouse.click(w/2,100);await p.waitForTimeout(300);await calm();
// home: routine path, star button, copy tile
ok(await p.locator('#path .step').count()===5&&await p.locator('#path').isVisible(),name+' routine path shows 5 steps');
ok(await p.locator('#starBtn').isVisible(),name+' star button on home');
ok(await p.locator('.it[data-k="copy"]').count()===1&&await p.locator('.it[data-k="stickers"]').count()===0,name+' copy me tile replaces stickers tile');
// body parts
await tapAt(200,232,700);ok(/Boop|nose|Beep|choo/.test(await cap()),name+' nose boop: '+await cap());
await calm();await tapAt(200,385,700);ok(/Pbbbt|Tummy/.test(await cap()),name+' tummy raspberry: '+await cap());
await calm();await tapAt(102,398,700);ok(/High five/.test(await cap()),name+' high five: '+await cap());
await calm();await tapAt(242,545,700);ok(/Kick|toes/.test(await cap()),name+' feet kick: '+await cap());
// peekaboo
await calm();await ev(()=>startPeek());ok(await ev(()=>st.peek),name+' peekaboo starts');
await p.screenshot({path:path.join(SHOTS,`v6-peek-${name}.png`)});
await tapAt(200,300,800);ok(!(await ev(()=>st.peek))&&/Peekaboo/.test(await cap()),name+' tap reveals: '+await cap());
// pop a floating bubble
await calm();await ev(()=>floatBubble());await p.waitForTimeout(900);
{const r=await p.locator('.fb2').first().boundingBox();await p.mouse.click(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(200);ok(await p.locator('.fb2').count()===0,name+' bubble popped')}
// needs build up: everything just done except food, so she asks for food
await ev(()=>{const n=Date.now();NEEDS.forEach(x=>S.last[x.m]=n);delete S.last.feed;S.day={d:today(),done:['bed','diaper','feed','clothes','car'],all:true}});
{const got=await ev(()=>{let c=0;for(let i=0;i<40;i++){lastNeed=null;if(pickNeed().m==='feed')c++}return c});ok(got>=28,name+' hungry when she has not eaten: '+got+'/40')}
await ev(()=>{S.day=null;S.last={}});
// copy me
await go('copy');let rounds=0;
for(let r=0;r<4;r++){await p.waitForFunction(()=>window.__ev("!!(st.copy&&st.copy.ready)"),null,{timeout:6000});
 if(r===0){const wrong=await ev(()=>st.copy.opts.find(k=>k!==st.copy.k));await click(`.it[data-k="${wrong}"]`,300);ok(/try again/i.test(await cap()),name+' wrong move: '+await cap());await p.waitForTimeout(1600)}
 const k=await ev(()=>st.copy.k);await click(`.it[data-k="${k}"]`,300);rounds++}
await p.waitForTimeout(2200);ok(/Great copying/.test(await cap()),name+' copy me finished after '+rounds+': '+await cap());
await p.waitForTimeout(3600);ok(await mode()==='home',name+' copy me back home');
// music sings it back
await go('music');for(const i of [0,2,4,2])await click(`.it[data-k="${i}"]`,250);
await p.waitForTimeout(2600);ok(/My turn|sing it/.test(await cap()),name+' she sings back: '+await cap());
await p.waitForTimeout(3200);ok(/song|Again/.test(await cap()),name+' song done: '+await cap());
// rock to sleep
await go('bed');await calm();{const [a,c]=await pt(200,330);await p.mouse.move(a,c);await p.mouse.down();
 for(let s=0;s<9;s++){const tx=a+(s%2?-90:90);for(let i=1;i<=6;i++){await p.mouse.move(a+(tx-a)*i/6,c);await p.waitForTimeout(20)}await p.mouse.move(a,c);await p.waitForTimeout(20)}
 await p.mouse.up()}
await p.waitForTimeout(2200);ok(await ev(()=>st.sleep),name+' rocked to sleep');
await p.screenshot({path:path.join(SHOTS,`v6-rocked-${name}.png`)});
await click('.it[data-k="wake"]',900);ok(await ev(()=>S.day.done.includes('bed')),name+' wake up lights the first step');
await p.waitForTimeout(3600);ok(await p.locator('#path .step.on').count()===1,name+' path shows 1 done');
// car surprises
await go('car');await calm();await tapAt(46,452,500);ok(/Beep|Honk/.test(await cap()),name+' steering wheel horn: '+await cap());
{const r=await p.locator('#scene').boundingBox();await p.mouse.click(r.x+r.width*.08,r.y+r.height*.3);await p.waitForTimeout(300);ok(await p.locator('#scene .bird').count()===1,name+' bird flies by')}
await p.screenshot({path:path.join(SHOTS,`v6-car-${name}.png`)});
// diaper bin lid
await go('diaper');await calm();await tapAt(30,486,120);ok(await ev(()=>st.lid),name+' bin lid flaps');
// whole day
await ev(()=>{['diaper','feed','clothes','car'].forEach(markDone)});await click('#home',2400);
ok(/whole day/.test(await cap()),name+' whole day celebration: '+await cap());
await p.screenshot({path:path.join(SHOTS,`v6-path-${name}.png`)});
// stickers from the star
await click('#starBtn',500);ok(await mode()==='stickers',name+' star opens sticker chart');
// doll friends gallery
await click('#home',600);await click('#dollsBtn',900);ok(await mode()==='dolls'&&await p.locator('#items .it').count()===12,name+' doll gallery shows 12 friends');
await p.screenshot({path:path.join(SHOTS,`v6-dolls-${name}.png`)});
await click('.it[data-k="d4"]',900);{const lb=await ev(()=>document.querySelector('#doll').getAttribute('aria-label'));ok(/Zainab/.test(lb)&&/wheelchair/.test(lb)&&/hijab/.test(lb),name+' picked Zainab: '+lb)}
ok(/Zainab/.test(await cap()),name+' she says hi: '+await cap());
ok(await p.evaluate(()=>document.querySelector('#doll').innerHTML.includes('#5b6bd6')),name+' wheelchair drawn');
await click('.it[data-k="d6"]',900);ok(/cochlear/.test(await ev(()=>document.querySelector('#doll').getAttribute('aria-label'))),name+' picked Nia with a cochlear implant');
await click('.it[data-k="d0"]',900);
// room timers: give the toy she wants, leave right away, home must not carry the toy wish
await go('toys');await p.waitForTimeout(400);
{const k=await ev(()=>{const l=document.querySelector('#doll').getAttribute('aria-label');const b=[...document.querySelectorAll('#items .it')].find(b=>l.includes(b.getAttribute('aria-label')));return b&&b.dataset.k});
 if(k){const [a,c]=[await p.locator(`.it[data-k="${k}"]`).boundingBox()].map(r=>[r.x+r.width/2,r.y+r.height/2])[0];const [tx,ty]=await pt(200,330);await p.mouse.move(a,c);await p.mouse.down();for(let i=1;i<=10;i++){await p.mouse.move(a+(tx-a)*i/10,c+(ty-c)*i/10);await p.waitForTimeout(16)}await p.mouse.up();await p.waitForTimeout(300)}
 await click('#home',3300);ok(!/Now the|wants (the )?(ball|teddy|blocks|bunny|car|duck)/i.test((await cap())+(await ev(()=>document.querySelector('#doll').getAttribute('aria-label')))),name+' no leftover toy wish: '+await cap())}
// leaving a room mid-flex must not leave her arms up
await ev(()=>{enter('home');clearTimeout(needT);spit()});await p.waitForTimeout(300);await click('.it[data-k="feed"]',400);
ok(!(await ev(()=>st.flex))&&!(await p.evaluate(()=>!!document.querySelector('#doll .raL ellipse[cx="120"]'))),name+' arms come down after leaving mid-flex');
await p.waitForTimeout(3200);ok(!(await ev(()=>st.flex))&&await ev(()=>st.paci==='floor'),name+' pacifier back on the floor');
await click('#home',600);
// busy watchdog
if(name==='iphone'){await ev(()=>{st.busy=true});await p.waitForTimeout(16500);ok(!(await ev(()=>st.busy)),name+' stuck busy clears itself')}
await ctx.close()}
await b.close();console.log(errs.length?'ERRORS:\n'+errs.join('\n'):'no errors');console.log(fails?fails+' failed':'all passed');process.exit(fails||errs.length?1:0)})();
