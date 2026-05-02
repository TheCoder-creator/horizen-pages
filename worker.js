export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const host = url.hostname;
    const path = url.pathname;
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

    // API
    if (host === 'kv.horizensearch.com') {
      if (request.method === 'PUT' && path === '/site') {
        try {
          const data = await request.json();
          const { name, html, css, js } = data;
          if (!name || !html) return new Response(JSON.stringify({ error: 'Missing fields' }), { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
          await env.HORIZEN_PAGES.put(`site:${name}`, JSON.stringify({ html, css: css || '', js: js || '' }));
          return new Response(JSON.stringify({ success: true, name }), { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
        } catch (e) { return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }); }
      }
      return new Response(JSON.stringify({ status: 'ok' }), { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
    }

    // UI
    if (host === 'pages.horizensearch.com') {
      return new Response(UI_HTML, { headers: { 'Content-Type': 'text/html;charset=UTF-8' } });
    }

    // User sites
    const match = host.match(/^(.+)\.horizensearch\.com$/);
    if (match) {
      const name = match[1];
      if (['pages', 'kv', 'www', 'api'].includes(name)) return new Response('Not found', { status: 404 });
      const data = await env.HORIZEN_PAGES.get(`site:${name}`);
      if (!data) return new Response('<h1>Site not found</h1><a href="https://pages.horizensearch.com">Deploy it</a>', { status: 404, headers: { 'Content-Type': 'text/html' } });
      const site = JSON.parse(data);
      let fullHtml = site.html;
      if (site.css) { const t = `<style>${site.css}</style>`; fullHtml = fullHtml.includes('</head>') ? fullHtml.replace('</head>', t + '\n</head>') : t + fullHtml; }
      if (site.js) { const t = `<script>${site.js}<\/script>`; fullHtml = fullHtml.includes('</body>') ? fullHtml.replace('</body>', t + '\n</body>') : fullHtml + t; }
      return new Response(fullHtml, { headers: { 'Content-Type': 'text/html;charset=UTF-8', 'Cache-Control': 'public, max-age=300' } });
    }
    return new Response('Not found', { status: 404 });
  }
};

const UI_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Horizen Pages — Free Static Hosting</title>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
<style>
:root{--bg:#06060A;--bg2:#0E0E14;--card:#13131B;--card-h:#1A1A24;--brd:#222233;--brd2:#2E2E42;--fg:#EAEAEF;--fg2:#A0A0B8;--mt:#5E5E78;--ac:#00D68F;--ac-h:#00F5A0;--ac-d:rgba(0,214,143,0.08);--ac-g:rgba(0,214,143,0.25);--dn:#FF4D6A;--wn:#FFAA2C}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Space Grotesk',sans-serif;background:var(--bg);color:var(--fg);min-height:100vh;overflow-x:hidden}
canvas#bgc{position:fixed;inset:0;z-index:0;pointer-events:none}
.orb{position:fixed;border-radius:50%;filter:blur(120px);opacity:.3;pointer-events:none;z-index:0}
.o1{width:500px;height:500px;background:radial-gradient(circle,var(--ac-g),transparent 70%);top:-150px;right:-100px;animation:f1 20s ease-in-out infinite}
.o2{width:400px;height:400px;background:radial-gradient(circle,rgba(0,180,220,.15),transparent 70%);bottom:-100px;left:-100px;animation:f2 25s ease-in-out infinite}
@keyframes f1{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(-80px,60px) scale(1.1)}66%{transform:translate(40px,-30px) scale(.9)}}
@keyframes f2{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(60px,-80px) scale(1.15)}}
.noise{position:fixed;inset:0;z-index:1;pointer-events:none;opacity:.03;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-size:256px}
.cw{position:relative;z-index:2}
.hdr{position:sticky;top:0;z-index:50;backdrop-filter:blur(20px) saturate(1.5);-webkit-backdrop-filter:blur(20px) saturate(1.5);background:rgba(6,6,10,.75);border-bottom:1px solid var(--brd)}
.gc{background:var(--card);border:1px solid var(--brd);border-radius:16px;transition:all .3s cubic-bezier(.4,0,.2,1)}
.gc:hover{border-color:var(--brd2);background:var(--card-h)}
.tb{padding:10px 20px;font-size:13px;font-weight:500;color:var(--mt);border:1px solid transparent;border-bottom:none;border-radius:10px 10px 0 0;background:transparent;cursor:pointer;transition:all .2s;font-family:'JetBrains Mono',monospace;display:flex;align-items:center;gap:8px}
.tb:hover{color:var(--fg2);background:var(--bg2)}
.tb.a{color:var(--ac);background:var(--card);border-color:var(--brd)}
.tb .dot{width:8px;height:8px;border-radius:50%;display:inline-block}
.ew{position:relative;border-radius:0 16px 16px 16px;overflow:hidden;border:1px solid var(--brd);border-top-color:var(--brd2)}
.et{background:var(--bg2);border-bottom:1px solid var(--brd);padding:8px 16px;display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--mt)}
.edt{width:100%;min-height:380px;padding:20px;background:var(--card);color:var(--fg);border:none;outline:none;resize:vertical;font-family:'JetBrains Mono',monospace;font-size:13px;line-height:1.7;tab-size:2;white-space:pre;overflow-wrap:normal;overflow-x:auto}
.edt::placeholder{color:var(--mt);opacity:.6}
.edt::-webkit-scrollbar{width:8px;height:8px}
.edt::-webkit-scrollbar-track{background:var(--card)}
.edt::-webkit-scrollbar-thumb{background:var(--brd2);border-radius:4px}
.bp{background:var(--ac);color:#06060A;font-weight:600;padding:14px 32px;border-radius:12px;border:none;cursor:pointer;font-size:15px;font-family:'Space Grotesk',sans-serif;transition:all .25s cubic-bezier(.4,0,.2,1);display:inline-flex;align-items:center;gap:10px}
.bp:hover{background:var(--ac-h);box-shadow:0 0 30px var(--ac-g),0 4px 20px rgba(0,0,0,.4);transform:translateY(-1px)}
.bp:active{transform:translateY(0) scale(.98)}
.bp:disabled{opacity:.5;cursor:not-allowed;transform:none}
.bs{background:var(--bg2);color:var(--fg2);font-weight:500;padding:10px 20px;border-radius:10px;border:1px solid var(--brd);cursor:pointer;font-size:13px;font-family:'Space Grotesk',sans-serif;transition:all .2s;display:inline-flex;align-items:center;gap:8px}
.bs:hover{border-color:var(--brd2);color:var(--fg);background:var(--card)}
.bg{background:transparent;color:var(--mt);border:none;cursor:pointer;padding:8px;border-radius:8px;transition:all .2s;display:inline-flex;align-items:center;justify-content:center}
.bg:hover{color:var(--fg);background:var(--bg2)}
.bg.dng:hover{color:var(--dn);background:rgba(255,77,106,.1)}
.inf{background:var(--bg2);border:1px solid var(--brd);border-radius:10px;padding:12px 16px;color:var(--fg);font-size:14px;font-family:'Space Grotesk',sans-serif;outline:none;transition:all .2s;width:100%}
.inf:focus{border-color:var(--ac);box-shadow:0 0 0 3px var(--ac-d)}
.inf::placeholder{color:var(--mt)}
.mdl{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.7);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .3s}
.mdl.v{opacity:1;pointer-events:all}
.mlc{background:var(--card);border:1px solid var(--brd);border-radius:20px;padding:32px;max-width:520px;width:90%;transform:scale(.9) translateY(20px);transition:transform .3s cubic-bezier(.4,0,.2,1)}
.mdl.v .mlc{transform:scale(1) translateY(0)}
.prf{width:100%;height:500px;border:none;border-radius:12px;background:#fff}
.tst{position:fixed;bottom:24px;right:24px;z-index:200;display:flex;flex-direction:column;gap:10px}
.tst-i{padding:14px 20px;border-radius:12px;font-size:14px;font-weight:500;display:flex;align-items:center;gap:10px;transform:translateX(120%);transition:transform .4s cubic-bezier(.4,0,.2,1);min-width:280px;box-shadow:0 8px 32px rgba(0,0,0,.4)}
.tst-i.sh{transform:translateX(0)}
.tst-i.ok{background:linear-gradient(135deg,#0D2818,#0A1F14);border:1px solid rgba(0,214,143,.3);color:var(--ac)}
.tst-i.er{background:linear-gradient(135deg,#2D0F16,#1F0A10);border:1px solid rgba(255,77,106,.3);color:var(--dn)}
.tst-i.inf{background:linear-gradient(135deg,#0F1D2D,#0A1420);border:1px solid rgba(0,160,220,.3);color:#00A0DC}
.s-item{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-radius:12px;background:var(--bg2);border:1px solid var(--brd);transition:all .2s;flex-wrap:wrap;gap:12px}
.s-item:hover{border-color:var(--brd2);background:var(--card)}
.sbdg{display:inline-flex;align-items:center;gap:6px;padding:6px 14px;background:var(--ac-d);border:1px solid rgba(0,214,143,.2);border-radius:8px;font-family:'JetBrains Mono',monospace;font-size:13px;color:var(--ac);transition:all .2s;text-decoration:none}
.sbdg:hover{background:rgba(0,214,143,.12);border-color:rgba(0,214,143,.35)}
.fic{width:48px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px}
@keyframes fiu{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
.ani{animation:fiu .6s cubic-bezier(.4,0,.2,1) forwards;opacity:0}
.d1{animation-delay:.1s}.d2{animation-delay:.2s}
.spr{width:20px;height:20px;border:2px solid rgba(6,6,10,.3);border-top-color:#06060A;border-radius:50%;animation:spn .6s linear infinite}
@keyframes spn{to{transform:rotate(360deg)}}
@keyframes pg{0%,100%{box-shadow:0 0 20px var(--ac-d)}50%{box-shadow:0 0 40px var(--ac-g)}}
::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:var(--bg)}::-webkit-scrollbar-thumb{background:var(--brd);border-radius:3px}
@media(max-width:768px){.edt{min-height:260px;font-size:12px}.prf{height:350px}.tb{padding:8px 14px;font-size:12px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important}.orb{animation:none!important}}
</style>
</head>
<body>
<canvas id="bgc"></canvas>
<div class="orb o1"></div>
<div class="orb o2"></div>
<div class="noise"></div>
<div class="cw">
<header class="hdr">
<div style="max-width:960px;margin:0 auto;padding:16px 24px;display:flex;align-items:center;justify-content:space-between">
<a href="#" onclick="showV('deploy');return false" style="display:flex;align-items:center;gap:12px;text-decoration:none">
<div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--ac),#00A8CC);display:flex;align-items:center;justify-content:center"><i class="fas fa-layer-group" style="color:#06060A;font-size:14px"></i></div>
<span style="font-size:18px;font-weight:700;color:var(--fg);letter-spacing:-.5px">Horizen Pages</span>
<span style="font-size:11px;padding:2px 8px;border-radius:99px;font-family:'JetBrains Mono',monospace;background:var(--ac-d);color:var(--ac);border:1px solid rgba(0,214,143,.15)">FREE</span>
</a>
<div style="display:flex;gap:4px">
<button onclick="showV('deploy')" class="bg" id="nd" title="Deploy" style="color:var(--ac);background:var(--ac-d)"><i class="fas fa-rocket" style="font-size:14px"></i></button>
<button onclick="showV('sites')" class="bg" id="ns" title="My Sites"><i class="fas fa-globe" style="font-size:14px"></i></button>
</div>
</div>
</header>
<main style="max-width:960px;margin:0 auto;padding:40px 24px">
<section id="v-deploy">
<div style="text-align:center;margin-bottom:48px" class="ani">
<h1 style="font-size:clamp(2rem,5vw,3.2rem);font-weight:700;letter-spacing:-1.5px;line-height:1.15;margin-bottom:16px">Ship your site in<br><span style="background:linear-gradient(135deg,var(--ac),#00C4E0);-webkit-background-clip:text;-webkit-text-fill-color:transparent">seconds, for free</span></h1>
<p style="font-size:17px;color:var(--fg2);max-width:520px;margin:0 auto">Upload HTML, CSS, and JavaScript. Get an instant subdomain on horizensearch.com.</p>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:40px" class="ani d1">
<div class="gc" style="padding:20px;display:flex;align-items:flex-start;gap:16px"><div class="fic" style="background:var(--ac-d);color:var(--ac)"><i class="fas fa-bolt"></i></div><div><div style="font-weight:600;font-size:14px;margin-bottom:4px">Instant Deploy</div><div style="font-size:12px;color:var(--mt);line-height:1.6">Click deploy and your site is live immediately.</div></div></div>
<div class="gc" style="padding:20px;display:flex;align-items:flex-start;gap:16px"><div class="fic" style="background:rgba(0,160,220,.08);color:#00A0DC"><i class="fas fa-shield-halved"></i></div><div><div style="font-weight:600;font-size:14px;margin-bottom:4px">Global CDN</div><div style="font-size:12px;color:var(--mt);line-height:1.6">Cloudflare edge network across 300+ cities.</div></div></div>
<div class="gc" style="padding:20px;display:flex;align-items:flex-start;gap:16px"><div class="fic" style="background:rgba(255,170,44,.08);color:var(--wn)"><i class="fas fa-infinity"></i></div><div><div style="font-weight:600;font-size:14px;margin-bottom:4px">Zero Limits</div><div style="font-size:12px;color:var(--mt);line-height:1.6">No accounts, no signups, no caps.</div></div></div>
</div>
<div class="ani d2">
<div style="margin-bottom:16px">
<label style="display:block;font-size:11px;font-weight:500;margin-bottom:8px;color:var(--fg2);letter-spacing:.5px">PROJECT NAME</label>
<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
<input type="text" id="pn" class="inf" placeholder="my-awesome-site" maxlength="30" style="max-width:360px;font-family:'JetBrains Mono',monospace;font-size:13px" oninput="updPv()">
<div class="sbdg" id="spv"><i class="fas fa-link" style="font-size:11px"></i><span>my-site0000.horizensearch.com</span></div>
</div>
<div style="font-size:11px;margin-top:6px;color:var(--mt)">Lowercase, numbers, hyphens only. 4 random digits appended.</div>
</div>
<div style="display:flex;align-items:flex-end;gap:4px" id="tabs">
<button class="tb a" data-t="html" onclick="swT('html')"><span class="dot" style="background:#E44D26"></span>index.html</button>
<button class="tb" data-t="css" onclick="swT('css')"><span class="dot" style="background:#264DE4"></span>style.css</button>
<button class="tb" data-t="js" onclick="swT('js')"><span class="dot" style="background:#F7DF1E"></span>script.js</button>
</div>
<div class="ew">
<div class="et"><span id="efn">index.html</span><div style="display:flex;align-items:center;gap:12px"><span id="cc" style="color:var(--mt)">0 chars</span><button class="bg" onclick="clrT()" title="Clear" style="padding:4px 8px"><i class="fas fa-eraser" style="font-size:11px"></i></button></div></div>
<textarea class="edt" id="ed" placeholder="Paste or type your HTML here..." spellcheck="false" oninput="onIn()"></textarea>
</div>
<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px">
<button class="bp" id="dbtn" onclick="doDeploy()"><i class="fas fa-rocket"></i>Deploy to Horizen</button>
<button class="bs" onclick="doPreview()"><i class="fas fa-eye"></i>Preview</button>
<button class="bs" onclick="loadTpl()"><i class="fas fa-wand-magic-sparkles"></i>Load Template</button>
</div>
<div style="margin-top:12px;font-size:11px;color:var(--mt)"><i class="fas fa-keyboard" style="margin-right:4px"></i>Ctrl+Enter deploy · Ctrl+P preview · Ctrl+1/2/3 tabs</div>
</div>
</section>
<section id="v-sites" style="display:none">
<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:32px;flex-wrap:wrap;gap:12px">
<div><h2 style="font-size:24px;font-weight:700;letter-spacing:-.5px">My Sites</h2><p style="font-size:13px;margin-top:4px;color:var(--mt)">Stored locally in your browser</p></div>
<button class="bs" onclick="clrAll()" id="cab" style="display:none"><i class="fas fa-trash-can"></i>Clear All</button>
</div>
<div id="sl"></div>
<div id="se" style="display:none;text-align:center;padding:80px 0">
<div style="width:64px;height:64px;border-radius:16px;background:var(--bg2);display:flex;align-items:center;justify-content:center;margin:0 auto 16px"><i class="fas fa-folder-open" style="font-size:20px;color:var(--mt)"></i></div>
<p style="font-weight:600;margin-bottom:4px;color:var(--fg2)">No sites yet</p>
<p style="font-size:13px;margin-bottom:24px;color:var(--mt)">Deploy your first site to see it here</p>
<button class="bp" onclick="showV('deploy')"><i class="fas fa-plus"></i>Deploy a Site</button>
</div>
</section>
</main>
<footer style="border-top:1px solid var(--brd);margin-top:80px">
<div style="max-width:960px;margin:0 auto;padding:32px 24px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px">
<div style="font-size:13px;color:var(--mt)">Horizen Pages — Free static hosting on Cloudflare</div>
<div style="font-size:13px;color:var(--mt)">No tracking. No cookies. No account.</div>
</div>
</footer>
</div>
<div class="mdl" id="pvm" onclick="if(event.target===this)clPv()">
<div class="mlc" style="max-width:900px;padding:0;overflow:hidden">
<div style="display:flex;align-items:center;justify-content:space-between;padding:16px;border-bottom:1px solid var(--brd)">
<div style="display:flex;align-items:center;gap:8px"><div style="width:12px;height:12px;border-radius:50%;background:#FF5F57"></div><div style="width:12px;height:12px;border-radius:50%;background:#FEBC2E"></div><div style="width:12px;height:12px;border-radius:50%;background:#28C840"></div><span style="margin-left:12px;font-size:13px;font-weight:500;color:var(--fg2)">Preview</span></div>
<button class="bg" onclick="clPv()"><i class="fas fa-xmark"></i></button>
</div>
<iframe class="prf" id="pvi" sandbox="allow-scripts allow-same-origin"></iframe>
</div>
</div>
<div class="mdl" id="dm" onclick="if(event.target===this)clDm()">
<div class="mlc" style="text-align:center">
<div style="width:64px;height:64px;border-radius:50%;background:var(--ac-d);border:2px solid rgba(0,214,143,.3);display:flex;align-items:center;justify-content:center;margin:0 auto 20px;animation:pg 2s ease-in-out infinite"><i class="fas fa-check" style="font-size:24px;color:var(--ac)"></i></div>
<h3 style="font-size:20px;font-weight:700;margin-bottom:8px">Deployed Successfully</h3>
<p style="font-size:13px;margin-bottom:24px;color:var(--mt)">Your site is now live at:</p>
<a id="du" href="#" target="_blank" class="sbdg" style="font-size:14px;padding:10px 20px"><i class="fas fa-external-link-alt" style="font-size:11px"></i><span id="dut"></span></a>
<div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-top:32px">
<button class="bs" onclick="cpDu()"><i class="fas fa-copy"></i>Copy URL</button>
<button class="bp" onclick="clDm()" style="padding:10px 24px">Done</button>
</div>
</div>
</div>
<div class="tst" id="tstc"></div>

<script>
const S={tab:'html',f:{html:'',css:'',js:''},sites:JSON.parse(localStorage.getItem('hz_s')||'[]'),busy:false,curUrl:''};
const AB='https://kv.horizensearch.com';
const TM={html:{fn:'index.html',ph:'Paste or type your HTML here...'},css:{fn:'style.css',ph:'/* Write your CSS here */\n\nbody {\n  margin: 0;\n  font-family: sans-serif;\n}'},js:{fn:'script.js',ph:'// Write your JavaScript here\n\nconsole.log("Hello from Horizen Pages!");'}};
let pvD=genD();
function genD(){return String(Math.floor(1000+Math.random()*9000))}
setInterval(()=>{pvD=genD();if(document.activeElement===document.getElementById('pn'))updPv()},3000);

// Background Particles
const cv=document.getElementById('bgc'),cx=cv.getContext('2d');
let pts=[],mx=0,my=0;
function rsCv(){cv.width=innerWidth;cv.height=innerHeight}
function inPt(){pts=[];const c=Math.min(50,Math.floor(innerWidth*innerHeight/30000));for(let i=0;i<c;i++)pts.push({x:Math.random()*cv.width,y:Math.random()*cv.height,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,s:Math.random()*2+.5,o:Math.random()*.4+.1})}
function drPt(){cx.clearRect(0,0,cv.width,cv.height);for(let i=0;i<pts.length;i++){const p=pts[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=cv.width;if(p.x>cv.width)p.x=0;if(p.y<0)p.y=cv.height;if(p.y>cv.height)p.y=0;cx.beginPath();cx.arc(p.x,p.y,p.s,0,Math.PI*2);cx.fillStyle='rgba(0,214,143,'+p.o+')';cx.fill();for(let j=i+1;j<pts.length;j++){const q=pts[j],dx=p.x-q.x,dy=p.y-q.y,d=Math.sqrt(dx*dx+dy*dy);if(d<150){cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(q.x,q.y);cx.strokeStyle='rgba(0,214,143,'+(0.06*(1-d/150))+')';cx.lineWidth=.5;cx.stroke()}}const mdx=p.x-mx,mdy=p.y-my,md=Math.sqrt(mdx*mdx+mdy*mdy);if(md<200){cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(mx,my);cx.strokeStyle='rgba(0,214,143,'+(0.1*(1-md/200))+')';cx.lineWidth=.5;cx.stroke()}}requestAnimationFrame(drPt)}
window.addEventListener('resize',()=>{rsCv();inPt()});
window.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
rsCv();inPt();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)drPt();

// Views
function showV(v){document.querySelectorAll('[id^="v-"]').forEach(e=>e.style.display='none');document.getElementById('v-'+v).style.display='block';document.getElementById('nd').style.color=v==='deploy'?'var(--ac)':'var(--mt)';document.getElementById('nd').style.background=v==='deploy'?'var(--ac-d)':'transparent';document.getElementById('ns').style.color=v==='sites'?'var(--ac)':'var(--mt)';document.getElementById('ns').style.background=v==='sites'?'var(--ac-d)':'transparent';if(v==='sites')renS()}

// Tabs
function swT(t){S.f[S.tab]=document.getElementById('ed').value;S.tab=t;const m=TM[t];document.querySelectorAll('.tb').forEach(b=>b.classList.toggle('a',b.dataset.t===t));const ed=document.getElementById('ed');ed.value=S.f[t]||'';ed.placeholder=m.ph;document.getElementById('efn').textContent=m.fn;updC()}
function onIn(){S.f[S.tab]=document.getElementById('ed').value;updC()}
function updC(){document.getElementById('cc').textContent=document.getElementById('ed').value.length.toLocaleString()+' chars'}
function clrT(){document.getElementById('ed').value='';S.f[S.tab]='';updC()}
function updPv(){let n=document.getElementById('pn').value.toLowerCase().replace(/[^a-z0-9-]/g,'').replace(/-+/g,'-').replace(/^-|-$/g,'');if(!n)n='my-site';document.querySelector('#spv span').textContent=n+pvD+'.horizensearch.com'}

// Template
function loadTpl(){S.f.html='<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>My Horizen Page</title>\n</head>\n<body>\n  <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0f172a,#1e293b);margin:0;">\n    <div style="text-align:center;padding:40px;">\n      <h1 style="font-family:system-ui,sans-serif;font-size:3rem;font-weight:800;color:#f1f5f9;margin:0 0 16px;">Hello, World</h1>\n      <p style="font-family:system-ui,sans-serif;font-size:1.2rem;color:#94a3b8;margin:0 0 32px;">Deployed on Horizen Pages for free</p>\n      <a href="#" style="display:inline-block;padding:14px 32px;background:#10b981;color:#fff;text-decoration:none;border-radius:12px;font-family:system-ui,sans-serif;font-weight:600;">Get Started</a>\n    </div>\n  </div>\n</body>\n</html>';S.f.css='/* Your styles here */';S.f.js='// Your JS here\nconsole.log("Welcome!");';document.getElementById('ed').value=S.f[S.tab];updC();toast('Template loaded','ok')}

// Build HTML
function buildH(){let h=S.f.html||'';const c=S.f.css||'',j=S.f.js||'';if(c.trim()){const t='<style>'+c+'</style>';h=h.includes('</head>')?h.replace('</head>',t+'\n</head>'):t+h}if(j.trim()){const t='<script>'+j+'<\/script>';h=h.includes('</body>')?h.replace('</body>',t+'\n</body>'):h+t}return h}

// Preview
function doPreview(){if(!S.f.html.trim()){toast('Write some HTML first','er');return}const h=buildH();const fr=document.getElementById('pvi');fr.src=URL.createObjectURL(new Blob([h],{type:'text/html'}));document.getElementById('pvm').classList.add('v')}
function clPv(){document.getElementById('pvm').classList.remove('v');document.getElementById('pvi').src='about:blank'}

// Deploy
async function doDeploy(){
  if(S.busy)return;
  if(!S.f.html.trim()){toast('Write some HTML before deploying','er');return}
  let name=document.getElementById('pn').value.toLowerCase().replace(/[^a-z0-9-]/g,'').replace(/-+/g,'-').replace(/^-|-$/g,'');
  if(!name)name='site';
  const digits=genD();
  const fullName=name+digits;
  S.busy=true;
  const btn=document.getElementById('dbtn');
  btn.disabled=true;
  btn.innerHTML='<div class="spr"></div> Deploying...';

  try{
    const r=await fetch(AB+'/site',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:fullName,html:S.f.html,css:S.f.css,js:S.f.js})});
    if(!r.ok)throw new Error(r.status);
    const d=await r.json();
    const siteUrl=fullName+'.horizensearch.com';
    S.curUrl=siteUrl;
    saveSite(fullName,siteUrl,false);
    showSuccess(siteUrl);
    toast('Deployed successfully!','ok');
  }catch(e){
    const siteUrl=fullName+'.horizensearch.com';
    S.curUrl=siteUrl;
    saveSite(fullName,siteUrl,true);
    showSuccess(siteUrl);
    toast('Saved locally — Worker not connected yet','inf');
  }finally{
    S.busy=false;
    btn.disabled=false;
    btn.innerHTML='<i class="fas fa-rocket"></i> Deploy to Horizen';
  }
}

function saveSite(name,url,local){
  S.sites.unshift({name,url,ts:Date.now(),hasCss:!!(S.f.css||'').trim(),hasJs:!!(S.f.js||'').trim(),local,html:S.f.html,css:S.f.css,js:S.f.js});
  localStorage.setItem('hz_s',JSON.stringify(S.sites));
}

function showSuccess(url){
  document.getElementById('dut').textContent=url;
  document.getElementById('du').href='https://'+url;
  document.getElementById('dm').classList.add('v');
}
function clDm(){document.getElementById('dm').classList.remove('v')}
function cpDu(){navigator.clipboard.writeText('https://'+S.curUrl).then(()=>toast('URL copied','ok'))}

// Sites List
function renS(){
  const l=document.getElementById('sl'),e=document.getElementById('se'),b=document.getElementById('cab');
  if(!S.sites.length){l.innerHTML='';e.style.display='block';b.style.display='none';return}
  e.style.display='none';b.style.display='flex';
  l.innerHTML=S.sites.map((s,i)=>{
    const dt=new Date(s.ts).toLocaleDateString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
    const badge=s.local?'<span style="font-size:11px;padding:2px 8px;border-radius:99px;background:rgba(255,170,44,.1);color:var(--wn);border:1px solid rgba(255,170,44,.2)">Local Only</span>':'<span style="font-size:11px;padding:2px 8px;border-radius:99px;background:var(--ac-d);color:var(--ac);border:1px solid rgba(0,214,143,.15)">Live</span>';
    const files=['HTML',s.hasCss?'CSS':'',s.hasJs?'JS':''].filter(Boolean).join(' · ');
    return '<div class="s-item" style="animation:fiu .4s '+(i*.05)+'s both"><div style="min-width:0"><div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap"><a href="https://'+s.url+'" target="_blank" style="font-family:\'JetBrains Mono\',monospace;font-size:13px;font-weight:500;color:var(--ac);text-decoration:none">'+s.url+'</a>'+badge+'</div><div style="display:flex;align-items:center;gap:12px;font-size:11px;color:var(--mt)"><span><i class="fas fa-clock" style="margin-right:4px"></i>'+dt+'</span><span><i class="fas fa-file-code" style="margin-right:4px"></i>'+files+'</span></div></div><div style="display:flex;gap:4px">'+(s.local?'<button class="bg" onclick="pvLocal('+i+')" title="Preview"><i class="fas fa-eye" style="font-size:13px"></i></button>':'')+'<button class="bg" onclick="cpUrl('+i+')" title="Copy"><i class="fas fa-copy" style="font-size:13px"></i></button><button class="bg dng" onclick="delSite('+i+')" title="Delete"><i class="fas fa-trash-can" style="font-size:13px"></i></button></div></div>';
  }).join('');
}
function cpUrl(i){navigator.clipboard.writeText('https://'+S.sites[i].url).then(()=>toast('URL copied','ok'))}
function pvLocal(i){
  const s=S.sites[i];if(!s.html)return;
  let h=s.html;
  if(s.css&&s.css.trim()){const t='<style>'+s.css+'</style>';h=h.includes('</head>')?h.replace('</head>',t+'\n</head>'):t+h}
  if(s.js&&s.js.trim()){const t='<script>'+s.js+'<\/script>';h=h.includes('</body>')?h.replace('</body>',t+'\n</body>'):h+t}
  document.getElementById('pvi').src=URL.createObjectURL(new Blob([h],{type:'text/html'}));
  document.getElementById('pvm').classList.add('v');
}
function delSite(i){S.sites.splice(i,1);localStorage.setItem('hz_s',JSON.stringify(S.sites));renS();toast('Site removed','inf')}
function clrAll(){S.sites=[];localStorage.removeItem('hz_s');renS();toast('All sites cleared','inf')}

// Toast
function toast(msg,type){
  const c=document.getElementById('tstc'),t=document.createElement('div');
  t.className='tst-i '+type;
  const ic={ok:'fa-check-circle',er:'fa-exclamation-circle',inf:'fa-info-circle'};
  t.innerHTML='<i class="fas '+ic[type]+'"></i><span>'+msg+'</span>';
  c.appendChild(t);
  requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('sh')));
  setTimeout(()=>{t.classList.remove('sh');setTimeout(()=>t.remove(),400)},3500);
}

// Keyboard shortcuts & Tab key
document.getElementById('ed').addEventListener('keydown',function(e){
  if(e.key==='Tab'){e.preventDefault();const s=this.selectionStart,en=this.selectionEnd;this.value=this.value.substring(0,s)+'  '+this.value.substring(en);this.selectionStart=this.selectionEnd=s+2;onIn()}
});
document.addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();doDeploy()}
  if((e.ctrlKey||e.metaKey)&&e.key==='p'){e.preventDefault();doPreview()}
  if(e.key==='Escape'){clPv();clDm()}
  if((e.ctrlKey||e.metaKey)&&e.key==='1'){e.preventDefault();swT('html')}
  if((e.ctrlKey||e.metaKey)&&e.key==='2'){e.preventDefault();swT('css')}
  if((e.ctrlKey||e.metaKey)&&e.key==='3'){e.preventDefault();swT('js')}
});

showV('deploy');
updPv();
updC();
</script>
</body>
</html>`;
