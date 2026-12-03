const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {spawn} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const out = __dirname;
const form = (newsletter=false) => `<div class="wpcf7"><form onsubmit="event.preventDefault()">${newsletter ? '<p><label>Name<input name="name" type="text"></label></p><p><label>Email<input type="email"></label></p><input type="submit" class="btn-orange" value="Subscribe">' : '<p><label>Your Name*<span class="wpcf7-form-control-wrap"><input type="text" required></span></label></p><p><label>Your Email*<span class="wpcf7-form-control-wrap"><input type="email" required></span></label></p><p><label>Company Name (optional)<input type="text"></label></p><p><label>Details of Travel Request*<textarea rows="10" required></textarea></label></p><p><span class="wpcf7-list-item"><label><input type="checkbox"><span> Yes, I would like to receive newsletters from 1DMC World.</span></label></span></p><input type="submit" value="Send"><div class="wpcf7-response-output"></div>'}</form></div>`;
const logo = `<svg class="custom-logo" width="238" height="40" viewBox="0 0 238 40" role="img" aria-label="1DMC World"><text x="0" y="32" fill="#04966e" font-family="Arial,sans-serif" font-size="30" font-weight="900">1DMC WORLD</text></svg>`;
const intro='With a global footprint of Destination Management Companies (DMCs) and Tour Operators in over 130 countries, our ideas, knowledge, insight and local travel expertise will help you to prepare proposals, win business and deliver exciting, creative and innovative programs that impress your clients. So, if you are planning a conference, meeting, special event, company incentive, group tour or luxury FIT - and need local expertise and support to make it happen - connect directly with our DMC partners on the ground. They are ready to support your planning with creativity, knowledge, and personalized service for successful MICE events and unforgettable travel experiences.';
const card=`<a href="#"><div class="card"><img alt="Destination preview" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='346' height='198'%3E%3Crect width='346' height='198' fill='%23054837'/%3E%3C/svg%3E"><h3>Africa</h3><p>Connect with our local destination experts.</p><span class="card-cta">Explore local DMCs</span></div></a>`;
function fixture(mode) {
const bodyClass={home:'home page-template-home',contact:'page-template-contact',country:'single-country',news:'page-template-news-archive'}[mode];
const content={
home:`<section id="countrygrid"><div class="hmintro"><h1>Trusted DMCs in over 130 countries</h1><p>${intro}</p></div><div class="countrygrid">${card.repeat(6)}</div></section><section id="testimonials"><div class="tflex"><div class="testholster"><h2>Testimonials</h2><div class="testimonialslider"><p>Thank you for a wonderful event. You were always one step ahead.</p></div></div><div class="newsigner"><h4>Sign Up to Our Newsletter</h4><p>Join Over 40k Travel Professionals</p>${form(true)}</div></div></section>`,
contact:`<section id="contact_page"><h1>Contact</h1><div class="cb_box"><div class="cbox_left"><h4>We'll put you in touch with a trusted DMC in your target destination</h4><p><a href="tel:+447365151135">+44 7365 151135</a></p><p><a href="mailto:info@1dmcworld.com">info@1dmcworld.com</a></p><p>Lymington, Hampshire, United Kingdom</p></div><div class="cbox_right">${form()}</div></div></section>`,
country:`<section id="besttime"><h3>Best Times To Go</h3><div class="bmonths">${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m=>`<div>${m}</div>`).join('')}</div><p class="btptext">The best time to visit Hawaii is generally from April to June and September to November. During these months, the weather is warm and pleasant, crowds are smaller, and accommodation prices are lower compared with the peak summer and winter holiday seasons. Peak summer and winter holidays are hotter, busier, and more expensive, though still great for beach and outdoor activities.</p></section>`,
news:`<section id="main_news_articles"><div class="listgrid"><a id="listbt" href="#">List</a><a id="gridbt" href="#">Grid</a></div><div class="bgrid listview">${Array.from({length:4},()=>`<div class="bgcard"><h5>Embark on an exotic journey to Zanzibar – The Spice Island</h5><p>Discover the allure of Zanzibar, an Indian Ocean Archipelago, off the East African coast of Tanzania.</p></div>`).join('')}</div></section>`
}[mode];
return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/style.css"><style>body{margin:0}main{padding-top:100px;min-height:1800px}#contact_page{background:#165c4d}.fixture-note{padding:10px 24px;color:#4d5662;font:14px Arial}#besttime .bmonths>div{padding:8px;background:#eee;border-radius:5px}.cbox_left p{color:white;margin-block:20px} </style></head><body class="${bodyClass}"><header id="masthead" class="site-header"><div class="hinterior"><div class="site-branding"><a href="#">${logo}</a></div><nav id="site-navigation" class="main-navigation"><button type="button" class="menu-toggle" aria-label="Open menu" aria-controls="primary-menu" aria-expanded="false">☰</button><div class="menu-main-container"><ul id="primary-menu"><li><a href="#destinations">Destinations</a></li><li><a href="#about">About</a></li><li><a href="#news">News</a></li><li><a href="#contact">Contact</a></li></ul></div></nav><div class="rfpholster"><button type="button" id="rfplaunch" class="rfp" aria-haspopup="dialog" aria-controls="rfpmodal">SUBMIT RFP</button></div></div></header><main><p class="fixture-note">LOCAL TABLET REVIEW · ${mode} · representative content, actual theme CSS and scripts</p>${content}</main><script src="/js/navigation.js"></script><script src="/js/dialog.js"></script><div id="rfpmodal" class="modal" aria-hidden="true"><div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="rfp-title" tabindex="-1"><button type="button" class="close" aria-label="Close request form">×</button><h3 id="rfp-title">Request For Proposal</h3>${form()}</div></div><script>addEventListener('scroll',()=>document.getElementById('masthead').classList.toggle('scrolled',scrollY>50));</script></body></html>`;
}
const server=http.createServer((req,res)=>{
const u=new URL(req.url,'http://localhost');
if(u.pathname==='/fixture'){res.setHeader('Content-Type','text/html');res.end(fixture(u.searchParams.get('mode')||'home'));return;}
const name=path.join(root,decodeURIComponent(u.pathname));
if(!name.startsWith(root+path.sep)||!fs.existsSync(name)){res.writeHead(404);res.end();return;}
res.setHeader('Content-Type',name.endsWith('.css')?'text/css':'text/javascript');res.end(fs.readFileSync(name));
});
(async()=>{
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const port=server.address().port;
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${path.join(out,'browser-profile')}`],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let ws;
try {
const endpoint=await new Promise((resolve,reject)=>{let log='';const timer=setTimeout(()=>reject(Error('Browser startup timed out')),15000);chrome.stderr.on('data',d=>{log+=d;const m=log.match(/DevTools listening on (ws:\/\/[^\s]+)/);if(m){clearTimeout(timer);resolve(m[1]);}});chrome.on('error',reject);});
ws=new WebSocket(endpoint);await new Promise((r,j)=>{const timer=setTimeout(()=>j(Error('Local browser connection timed out')),10000);ws.addEventListener('open',()=>{clearTimeout(timer);r()},{once:true});ws.addEventListener('error',()=>{clearTimeout(timer);j(Error('Local browser connection failed'))},{once:true});});
let seq=0;const pending=new Map();
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result);}});
const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(Error('Timed out: '+method));},10000);pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v)},reject:e=>{clearTimeout(timer);reject(e)}});ws.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});
const {targetId}=await send('Target.createTarget',{url:'about:blank'});const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
const cmd=(method,params={})=>send(method,params,sessionId);
await cmd('Page.enable');await cmd('Runtime.enable');
const evaluate=async expression=>{const r=await cmd('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
const load=async mode=>{await cmd('Page.navigate',{url:`http://127.0.0.1:${port}/fixture?mode=${mode}`});for(let i=0;i<100;i++){if(await evaluate("document.readyState==='complete' && !!document.querySelector('#masthead')"))break;await new Promise(r=>setTimeout(r,20));}};
const results=[];const fail=[];
const sizes=[[320,740],[390,844],[600,900],[768,1024],[820,1180],[834,1194],[1024,768],[1180,820],[1194,834],[1280,800],[1281,800],[1366,1024],[1440,900],[1920,1080]];
for(const [width,height] of sizes){
await cmd('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
for(const mode of ['home','contact','country','news']){
await load(mode);
const checks=await evaluate(`(()=>{
const results=[];const check=(name,pass)=>results.push({name,pass:!!pass});const q=s=>document.querySelector(s);const rect=s=>q(s).getBoundingClientRect();const visible=s=>{const e=q(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0};
const logo=rect('.custom-logo'),rfp=rect('#rfplaunch');
check('header fits',logo.left>=0&&logo.right<=rfp.left&&rfp.right<=innerWidth);
check('RFP launcher visible',visible('#rfplaunch'));
check('no horizontal overflow',document.documentElement.scrollWidth<=innerWidth+1);
if(innerWidth<=1280){check('compact button visible',visible('.menu-toggle'));check('menu initially closed',!visible('#primary-menu'));q('.menu-toggle').click();check('menu opens once',visible('#primary-menu')&&q('.menu-toggle').getAttribute('aria-expanded')==='true');const m=rect('#primary-menu');check('menu fits screen',m.left>=0&&m.right<=innerWidth&&m.top>=rect('#masthead').bottom);q('.menu-toggle').click();check('menu closes once',!visible('#primary-menu')&&q('.menu-toggle').getAttribute('aria-expanded')==='false');}
else {check('desktop navigation visible',visible('#primary-menu'));const n=rect('#primary-menu');check('desktop navigation does not overlap',n.left>=logo.right&&n.right<=rfp.left);}
if(q('.hmintro')) {check('intro clears region cards',rect('.countrygrid').top>=rect('.hmintro p').bottom);const r=rect('.newsigner .wpcf7');check('newsletter capped',r.width<=521);check('newsletter button compact',rect('.newsigner input[type=submit]').width<=200);check('newsletter subtitle aligned',getComputedStyle(q('.newsigner > p')).textAlign==='center');}
if(q('.cb_box')) {const r=rect('.cbox_right');check('contact form fits panel',r.right<=rect('.cb_box').right);check('contact inputs fit',Array.from(q('.cbox_right').querySelectorAll('input,textarea')).every(e=>e.getBoundingClientRect().right<=r.right+1));}
if(q('.btptext'))check('best-time text uses tablet width',innerWidth>1366||rect('.btptext').width>=Math.min(document.documentElement.clientWidth-48,1100)-1);
if(q('.bgrid'))check('news list uses tablet width',innerWidth>1366||rect('.bgrid').width>=Math.min(document.documentElement.clientWidth-48,1100)-1);
return results;})()`);
results.push({width,height,mode,checks});for(const c of checks)if(!c.pass)fail.push({width,height,mode,name:c.name});
if(width===820){const shot=await cmd('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,`${mode}-820.png`),Buffer.from(shot.data,'base64'));}
}
}
// Short heights model landscape browser chrome and the reduced space above a keyboard.
for(const [width,height] of [[820,500],[1180,650],[1024,360],[390,420]]){
await cmd('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await load('contact');
await evaluate("window.scrollTo(0,200);document.querySelector('#rfplaunch').focus();document.querySelector('#rfplaunch').click()");
const metrics=await evaluate(`(()=>{const d=document.querySelector('[role=dialog]');const r=d.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,top:r.top,bottom:r.bottom,height:r.height,scrollHeight:d.scrollHeight,clientHeight:d.clientHeight};})()`);
await cmd('Input.dispatchMouseEvent',{type:'mouseWheel',x:metrics.x,y:metrics.y,deltaY:2000,deltaX:0});await new Promise(r=>setTimeout(r,150));
const checks=await evaluate(`(()=>{const d=document.querySelector('[role=dialog]'),s=d.querySelector('input[type=submit]'),r=d.getBoundingClientRect(),b=s.getBoundingClientRect(),c=d.querySelector('.close').getBoundingClientRect();return [{name:'dialog inside visible screen',pass:r.top>=0&&r.bottom<=innerHeight+1},{name:'wheel scrolls dialog',pass:d.scrollTop>0},{name:'Send reachable',pass:b.top>=r.top&&b.bottom<=r.bottom},{name:'Close remains visible',pass:c.top>=r.top&&c.bottom<=r.bottom}];})()`);
if(width===1180){const shot=await cmd('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'rfp-1180-short.png'),Buffer.from(shot.data,'base64'));}
await cmd('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
checks.push({name:'Escape restores page and focus',pass:await evaluate("document.querySelector('#rfpmodal').getAttribute('aria-hidden')==='true' && document.activeElement.id==='rfplaunch' && Math.abs(scrollY-200)<2 && document.body.style.position!== 'fixed'")});
results.push({width,height,mode:'RFP short viewport',checks});for(const c of checks)if(!c.pass)fail.push({width,height,mode:'RFP',name:c.name});
}
// Rotation, scrolled header and keyboard focus regression checks.
await cmd('Emulation.setDeviceMetricsOverride',{width:834,height:1194,deviceScaleFactor:1,mobile:false});await load('country');
await evaluate("scrollTo(0,200);document.querySelector('.menu-toggle').click()");
const extra=[];
extra.push({name:'scrolled tablet menu opens',pass:await evaluate("getComputedStyle(document.querySelector('#primary-menu')).display==='flex'")});
await cmd('Emulation.setDeviceMetricsOverride',{width:1366,height:1024,deviceScaleFactor:1,mobile:false});
await evaluate("new Promise(r=>setTimeout(r,80))");
extra.push({name:'rotation clears open menu state',pass:await evaluate("document.querySelector('.menu-toggle').getAttribute('aria-expanded')==='false'")});
await cmd('Emulation.setDeviceMetricsOverride',{width:834,height:1194,deviceScaleFactor:1,mobile:false});
await evaluate("new Promise(r=>setTimeout(r,80))");
extra.push({name:'rotated portrait menu starts closed',pass:await evaluate("getComputedStyle(document.querySelector('#primary-menu')).display==='none'")});
await evaluate("document.querySelector('#rfplaunch').click()");
await cmd('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
extra.push({name:'Tab enters dialog controls',pass:await evaluate("document.activeElement.classList.contains('close')")});
await cmd('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8});
extra.push({name:'Shift Tab stays in dialog',pass:await evaluate("document.activeElement.type==='submit' && !!document.activeElement.closest('[role=dialog]')")});
await cmd('Emulation.setDeviceMetricsOverride',{width:1194,height:360,deviceScaleFactor:1,mobile:false});
await evaluate("new Promise(r=>setTimeout(r,80))");
extra.push({name:'open dialog adapts to rotation and short height',pass:await evaluate("document.querySelector('[role=dialog]').getBoundingClientRect().bottom<=innerHeight")});
await evaluate("document.querySelector('#rfpmodal .close').click()");
extra.push({name:'Close button restores page',pass:await evaluate("document.body.style.position!=='fixed' && document.querySelector('#rfpmodal').getAttribute('aria-hidden')==='true'")});
await cmd('Emulation.setDeviceMetricsOverride',{width:820,height:1180,deviceScaleFactor:1,mobile:false});await load('home');
await evaluate("document.querySelector('.newsigner').scrollIntoView({block:'center'})");
const newsletterShot=await cmd('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'newsletter-820.png'),Buffer.from(newsletterShot.data,'base64'));
results.push({mode:'rotation and keyboard',checks:extra});for(const c of extra)if(!c.pass)fail.push({mode:'rotation and keyboard',name:c.name});
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({cases:results.length,checks:results.reduce((n,r)=>n+r.checks.length,0),failures:fail,results},null,2));
console.log(JSON.stringify({cases:results.length,checks:results.reduce((n,r)=>n+r.checks.length,0),failures:fail},null,2));
await send('Browser.close');
if(fail.length)process.exitCode=1;
} finally {if(ws)ws.close();chrome.kill();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
