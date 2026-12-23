// a contact sheet of scenes, two per row. usage: node dev/shots.js '[["world", camX, hour, "event or empty", seconds, "optional js"], ...]' out.png
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1024,height:576}});
p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,600)));
await p.goto('http://localhost:'+(process.env.PORT||8791)+'/index.html'); await p.waitForTimeout(400);
const rows=JSON.parse(process.argv[2]);
const url=await p.evaluate(async rows=>{ window.requestAnimationFrame=()=>0; const st=window.setTimeout; const T=[]; window.setTimeout=(f,ms)=>{T.push([W0.t+ms/1000,f]);}; const D0=Dir.step; Dir.step=()=>{ const n=T.filter(q=>q[0]<=W0.t); for(const q of n){T.splice(T.indexOf(q),1); q[1]&&q[1]();} };
 const W=F.W,H=F.H,Z=3; const o=document.createElement('canvas'); o.width=2*W*Z; o.height=Math.ceil(rows.length/2)*H*Z; const g=o.getContext('2d'); g.imageSmoothingEnabled=false; Cfg.day=0;
 rows.forEach(([w,x,h,ev,s,js],j)=>{ T.length=0; loadWorld(w); W0.cam=x; W0.hour=h; road.step(1); if(js)eval(js); if(ev) EV[ev](); road.step(s); const im=document.createElement('canvas'); im.width=W;im.height=H; im.getContext('2d').putImageData(F.img,0,0); g.drawImage(im,(j%2)*W*Z,Math.floor(j/2)*H*Z,W*Z,H*Z); });
 return o.toDataURL(); },rows);
require('fs').writeFileSync(process.argv[3],Buffer.from(url.split(',')[1],'base64')); await b.close(); })();
