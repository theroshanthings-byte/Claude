const {chromium}=require('playwright'),fs=require('fs');const S='/tmp/claude-0/s/671099529179/scratchpad';
(async()=>{const b=await chromium.launch();const H={};
for(const f of fs.readdirSync(S+'/shot').filter(f=>f.endsWith('.html'))){const n=f.slice(0,-5),m=n[0]=='m';const p=await b.newPage({viewport:{width:m?390:1440,height:900}});
await p.goto('file://'+S+'/shot/'+f,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
const r=await p.evaluate(()=>{const R=document.querySelector('body>div'),W=R.clientWidth;return{h:Math.ceil(R.getBoundingClientRect().height),o:[...R.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>W+1&&!e.closest('svg')).map(e=>e.tagName+':'+e.textContent.slice(0,30)).slice(0,5),f:document.fonts.check('20px "Inter Tight"')+','+document.fonts.size}});
H[n+'.dc.html']=r.h;console.log(n,r.h,r.o,r.f);await p.screenshot({path:S+'/shot/'+n+'.png',fullPage:true});await p.close()}
fs.writeFileSync(S+'/w/h.json',JSON.stringify(H));await b.close()})()
