// Talking voice: a fake speech engine that behaves like Safari (voices show up late, slow lines, late end events after cancel)
const {chromium}=require('playwright');const path=require('path');
const FILE='file://'+path.resolve(__dirname,'../public/index.html')+'?seed=5';
const FAKE=()=>{const log=[];window.__log=log;let cur=null,q=[],ready=false;setTimeout(()=>ready=true,300);
 const V=[{name:'Fred',voiceURI:'com.apple.speech.Fred',lang:'en-US',localService:true},{name:'Samantha',voiceURI:'com.apple.voice.compact.en-US.Samantha',lang:'en-US',localService:true},{name:'Ava (Premium)',voiceURI:'com.apple.voice.premium.en-US.Ava',lang:'en-US',localService:true},{name:'Daniel',voiceURI:'com.apple.voice.compact.en-GB.Daniel',lang:'en-GB',localService:true}];
 const next=()=>{if(cur||!q.length)return;cur=q.shift();const u=cur;log.push({ev:'start',t:u.text,pitch:u.pitch,voice:u.voice&&u.voice.name});u._tm=setTimeout(()=>{if(cur!==u)return;cur=null;log.push({ev:'end',t:u.text});u.onend&&u.onend();next()},u.text.length*120)};
 const ss={get speaking(){return!!cur},get pending(){return q.length>0},paused:false,onvoiceschanged:null,getVoices:()=>ready?V:[],
  speak(u){q.push(u);next()},cancel(){const c=cur,old=q;cur=null;q=[];if(c){clearTimeout(c._tm);log.push({ev:'cut',t:c.text});setTimeout(()=>c.onend&&c.onend(),200)}old.forEach(u=>setTimeout(()=>u.onend&&u.onend(),200))},resume(){},pause(){}};
 Object.defineProperty(window,'speechSynthesis',{value:ss,configurable:true});
 window.SpeechSynthesisUtterance=function(t){this.text=t;this.pitch=1;this.rate=1;this.volume=1;this.voice=null}};
(async()=>{const b=await chromium.launch();const errs=[];let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:780}});await ctx.addInitScript(FAKE);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(FILE);await p.waitForTimeout(500);const ev=s=>p.evaluate(s=>window.__ev(s),s),log=()=>p.evaluate(()=>window.__log);
await p.mouse.click(195,120);await p.waitForTimeout(200);await ev("hush();clearTimeout(needT);window.__log.length=0");
// a long line, then a short one right away: the short one waits, nothing is cut
const LONG="My tummy is rumbly and I really want some yummy banana please!";
await ev(`say(${JSON.stringify(LONG)});setTimeout(()=>say('Yay!'),300)`);await p.waitForTimeout(LONG.length*120+1600);
let L=await log();
ok(!L.some(e=>e.ev==='cut'),'long line is not cut off: '+JSON.stringify(L.map(e=>e.ev+':'+e.t.slice(0,12))));
ok(L.filter(e=>e.ev==='start').map(e=>e.t).slice(0,2).join('|')===LONG+'|Yay!','queued line plays after it');
ok(L[0]&&L[0].voice==='Ava (Premium)','picks the premium voice even when voices arrive late: '+(L[0]&&L[0].voice));
ok(L[0]&&Math.abs(L[0].pitch-1.1)<.01,'natural pitch: '+(L[0]&&L[0].pitch));
// a late end event from a cut line must not let the next line cut the new one
await ev("window.__log.length=0;say('First line that will be cut short now',true);setTimeout(()=>say('Bedtime! Night night, sleepy head!',true),400);setTimeout(()=>say('Okay'),700)");
await p.waitForTimeout(9000);L=await log();
const starts=L.filter(e=>e.ev==='start').map(e=>e.t);
ok(starts.includes('Bedtime! Night night, sleepy head!')&&!L.some(e=>e.ev==='cut'&&e.t.startsWith('Bedtime')),'urgent line plays whole after a cut: '+JSON.stringify(L.map(e=>e.ev+':'+e.t.slice(0,10))));
ok(starts.indexOf('Okay')>starts.indexOf('Bedtime! Night night, sleepy head!')&&L.some(e=>e.ev==='end'&&e.t==='Okay'),'line queued behind it still plays');
// settings: voice list with the best voice marked, picking one is saved
await p.evaluate(()=>{document.querySelector('#gear').focus()});await p.keyboard.press('Enter');await p.waitForTimeout(400);
const pills=await p.$$eval('#pVoices .pill',bs=>bs.map(b=>b.textContent));ok(pills[0]==='Ava (best)'&&!pills.some(t=>/Fred/.test(t)),'voice list: '+pills.join(', '));
await p.click('#pVoices .pill:nth-child(2)');await p.waitForTimeout(300);
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('dollcare2')).voiceURI)==='com.apple.voice.compact.en-US.Samantha','picked voice saved');
await p.click('#pPitch [data-i="0"]');await p.waitForTimeout(300);L=await log();ok(L[L.length-1].pitch===1,'lower pitch preview');
await b.close();console.log(errs.length?'ERRORS:\n'+errs.join('\n'):'no errors');console.log(fails?fails+' failed':'all passed');process.exit(fails||errs.length?1:0)})();
