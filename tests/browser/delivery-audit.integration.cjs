/** Explicit browser integration check; uses only a disposable loopback HTTP fixture. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const ROOT=path.resolve(__dirname,'../..');
const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="blue"/></svg>');
const heavy=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><!--'+'x'.repeat(8000)+'--><rect width="1200" height="800" fill="red"/></svg>');
async function main(){
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'blanco-delivery-integration-'));const hits={post:0,protected:0,external:0,fallback:0,websocket:0};
 const outside=http.createServer((req,res)=>{hits.external++;res.end('external');});outside.listen(0,'127.0.0.1');await once(outside,'listening');
 const external=`http://127.0.0.1:${outside.address().port}`;
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://fixture');
  if(req.method==='POST')hits.post++;
  if(url.pathname.startsWith('/wp-admin')||url.searchParams.has('action'))hits.protected++;
  if(url.pathname==='/fallback.svg')hits.fallback++;
  if(url.pathname==='/external'){res.writeHead(302,{Location:external+'/image.svg'});return res.end();}
  if(url.pathname==='/redirect'){res.writeHead(302,{Location:'/ok'});return res.end();}
  if(url.pathname==='/missing'||url.pathname==='/broken.png'||url.pathname==='/background.svg'||url.pathname==='/fallback.svg'){res.writeHead(404);return res.end('Missing');}
  if(url.pathname==='/ok.svg'||url.pathname==='/heavy.svg'||url.pathname==='/offscreen.svg'||url.pathname==='/valid(1).svg'){const body=url.pathname==='/heavy.svg'?heavy:svg;res.writeHead(200,{'Content-Type':'image/svg+xml','Content-Length':body.length});return res.end(req.method==='HEAD'?undefined:body);}
  if(url.pathname==='/fake.png'){res.writeHead(200,{'Content-Type':'text/html'});return res.end('<p>This is not an image</p>');}
  res.setHeader('Content-Type','text/html');
  if(url.pathname==='/ok')return res.end('<h1>Good page</h1><a href="/">Home</a>');
  res.end(`<!doctype html><title>Audit fixture</title><h1>Audit</h1><a href="/ok">Good</a><a href="/missing">Missing</a><a href="/redirect">Redirect</a><a href="/external">External redirect</a><a href="/wp-admin/">Admin</a><a href="/?action=delete">Unsafe</a><img src="/ok.svg"><picture><source srcset="/ok.svg"><img id="picture" width="10" height="10"></picture><img id="empty"><img src="/broken.png" width="10" height="10"><img src="/fake.png" width="10" height="10"><img id="responsive" src="/fallback.svg" srcset="/ok.svg 300w, /heavy.svg 900w" sizes="100vw" width="1200" height="800"><img src="${external}/image.svg" width="10" height="10"><div style="background-image:url('/background.svg');width:100px;height:100px"></div><img id="inline" width="10" height="10" src="data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2210%22%20height=%2210%22%3E%3C/svg%3E"><div style="width:200px;overflow:hidden"><div style="display:flex"><div style="width:10000px;flex-shrink:0"></div><img id="offscreen" loading="lazy" src="/offscreen.svg" width="10" height="10"></div></div><div id="parentheses" style="background-image:url('/valid(1).svg');width:10px;height:10px"></div><svg width="10" height="10"><a href="/ok"><text>SVG link</text></a></svg><div style="height:1600px"></div><img id="lazy" loading="lazy" src="/ok.svg" width="10" height="10"><script>fetch('/forbidden-post',{method:'POST',body:'not allowed'}).catch(()=>{});new WebSocket(location.origin.replace(/^http/,'ws')+'/ws');</script>`);
 });
 server.on('upgrade',(_req,socket)=>{hits.websocket++;socket.destroy();});
 server.listen(0,'127.0.0.1');await once(server,'listening');
 async function run(output,extra=[]){
  const child=spawn(process.execPath,[path.join(ROOT,'scripts/audit-site.cjs'),'--url',`http://127.0.0.1:${server.address().port}/`,'--output',output,'--image-budget-kb','1',...extra],{cwd:ROOT});let log='';child.stdout.on('data',c=>log+=c);child.stderr.on('data',c=>log+=c);const [code]=await once(child,'exit');assert.equal(code,1,log);return JSON.parse(fs.readFileSync(path.join(output,'report.json')));
 }
 try {
  const report=await run(path.join(temp,'full'));
  const codes=new Set(report.findings.map(f=>f.code));
  assert.ok(report.pages.flatMap(p=>p.images).filter(i=>i.element==='#parentheses').every(i=>i.url.endsWith('/valid(1).svg')));
  assert.ok(!report.findings.some(f=>f.element==='#parentheses'&&f.severity==='error'));
  for(const code of ['link_unreachable','image_unreachable','image_decode','image_dimensions','image_source','image_budget','image_unchecked'])assert.ok(codes.has(code),code);
  assert.ok(report.pages.some(p=>p.viewport==='desktop')&&report.pages.some(p=>p.viewport==='mobile'));
  assert.ok(report.pages.flatMap(p=>p.images).filter(i=>i.element==='#responsive').every(i=>i.url.endsWith('/heavy.svg')));
  assert.ok(!report.findings.some(f=>['#picture','#inline'].includes(f.element)&&f.severity==='error'));
  assert.ok(!report.findings.some(f=>f.element==='#offscreen'&&f.code==='image_pending'));
  assert.ok(report.pages.flatMap(p=>p.images).filter(i=>i.element==='#offscreen').every(i=>!i.seenInViewport));
  assert.ok(!report.findings.some(f=>f.element==='#lazy'&&f.code==='image_pending'));
  assert.deepEqual(hits,{post:0,protected:0,external:0,fallback:0,websocket:0});
  const limited=await run(path.join(temp,'limited'),['--max-pages','1']);assert.ok(limited.summary.limitsReached.includes('pagina’s'));
  console.log(`PASS: real desktop/mobile scan, srcset/lazy loading, broken links/images, backgrounds, HTML decode errors, weight, exclusions, no POST/external/admin traffic and visible crawl cap (${report.pages.length} page views).`);
 } finally {await new Promise(r=>server.close(r));await new Promise(r=>outside.close(r));fs.rmSync(temp,{recursive:true,force:true});}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
