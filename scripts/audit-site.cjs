#!/usr/bin/env node
/** Read-only delivery audit. Browser dependencies are loaded only by the CLI/runAudit. */
const fs=require('node:fs');
const path=require('node:path');
const dns=require('node:dns/promises');
const ROOT=path.resolve(__dirname,'..');
const FORMAT='blanco-delivery-audit-v1';
const VIEWPORTS=[{name:'desktop',viewport:{width:1440,height:1000},deviceScaleFactor:1},{name:'mobile',viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}];

function normalizeUrl(value,base) {
    try {const u=new URL(value,base);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return null;u.hash='';return u.href;} catch{return null;}
}
function unsafeUrl(value) {
    const u=new URL(value);let pathname;
    try {pathname=decodeURIComponent(u.pathname);} catch{return true;}
    if(/(?:^|\/)(?:wp-admin|wp-json|wp-login\.php|wp-cron\.php|wp-comments-post\.php|xmlrpc\.php|wp-signup\.php|logout|log-out)(?:\/|$)/i.test(pathname))return true;
    return [...u.searchParams.keys()].some(key=>/^(?:action|_wpnonce|_ajax_nonce|add-to-cart|remove_item|wc-ajax|logout)$/i.test(key));
}
function withinScope(value,options,asset=false) {
    const u=new URL(value);
    if(unsafeUrl(value))return false;
    if(asset)return options.assetOrigins.includes(u.origin);
    return u.origin===new URL(options.url).origin && (u.pathname===options.scopePath.replace(/\/$/,'')||u.pathname.startsWith(options.scopePath));
}
function positiveDimension(value) {return /^\d+(?:\.\d+)?$/.test(value||'')&&Number(value)>0;}
function imageFindings(image,budget) {
    const found=[];
    const add=(code,severity,message)=>found.push({code,severity,message});
    if(image.kind==='img'&&(!positiveDimension(image.width)||!positiveDimension(image.height)))add('image_dimensions','warning','Afbeelding mist geldige width/height-attributen; controleer of de ruimte stabiel gereserveerd is.');
    if(image.kind==='img'&&!image.hasSource){add('image_source','error','Afbeelding heeft geen bron.');return found;}
    if(!image.url)return found;
    if(image.skipped){add('image_unchecked','warning','Afbeelding niet volledig gecontroleerd: '+image.skipped);return found;}
    if(image.status>=400||image.networkError)add('image_unreachable','error',image.networkError||`Afbeelding geeft HTTP ${image.status}.`);
    else if(image.kind==='img'&&image.complete&&image.naturalWidth===0)add('image_decode','error','De browser kan deze afbeelding niet weergeven.');
    else if(image.kind==='img'&&!image.complete&&image.visible&&image.seenInViewport)add('image_pending','warning','Afbeelding was na de laadtijd nog niet geladen.');
    const failed=image.status>=400||image.networkError||(image.kind==='img'&&image.complete&&image.naturalWidth===0);
    if(!failed&&image.bytes>budget)add('image_budget','warning',`Gekozen beeldbestand is ${Math.ceil(image.bytes/1024)} kB; projectgrens is ${Math.ceil(budget/1024)} kB.`);
    else if(!failed&&image.bytes===null&&image.visible&&image.status<400)add('image_size_unknown','warning','Bestandsgrootte kon niet betrouwbaar worden bepaald.');
    return found;
}
function parseArgs(args) {
    const options={maxPages:30,maxLinks:500,maxRequests:1000,maxImages:200,imageBudgetKb:500,timeout:15000,output:path.join(ROOT,'output/delivery-audit'),assetOrigins:[],seeds:[],allowLocalCertificate:false,failOnWarning:false,channel:'chrome'};
    const names={'--url':'url','--output':'output','--max-pages':'maxPages','--max-links':'maxLinks','--max-requests':'maxRequests','--max-images':'maxImages','--image-budget-kb':'imageBudgetKb','--timeout':'timeout','--channel':'channel'};
    for(let i=0;i<args.length;i++) {
        const arg=args[i];
        if(arg==='--help'){options.help=true;continue;}
        if(arg==='--allow-local-certificate'){options.allowLocalCertificate=true;continue;}
        if(arg==='--fail-on-warning'){options.failOnWarning=true;continue;}
        if(arg==='--asset-origin'||arg==='--path') {if(!args[i+1]||args[i+1].startsWith('--'))throw new Error('Waarde ontbreekt bij '+arg);options[arg==='--path'?'seeds':'assetOrigins'].push(args[++i]);continue;}
        if(!names[arg]||!args[i+1]||args[i+1].startsWith('--'))throw new Error('Onbekende of onvolledige optie: '+arg);
        options[names[arg]]=args[++i];
    }
    if(options.help)return options;
    options.url=normalizeUrl(options.url);
    if(!options.url)throw new Error('Geef --url met de basis-URL van de website, zonder inloggegevens.');
    for(const key of ['maxPages','maxLinks','maxRequests','maxImages','imageBudgetKb','timeout']) {
        options[key]=Number(options[key]);if(!Number.isInteger(options[key])||options[key]<=0)throw new Error('Gebruik een positief geheel getal voor '+key);
    }
    options.scopePath=new URL('.',options.url).pathname;
    options.assetOrigins=[new URL(options.url).origin,...options.assetOrigins.map(value=>{const u=normalizeUrl(value);if(!u)throw new Error('Ongeldige asset-origin.');return new URL(u).origin;})];
    options.assetOrigins=[...new Set(options.assetOrigins)];
    options.seeds=[options.url,...options.seeds.map(value=>normalizeUrl(value,options.url))];
    if(options.seeds.some(value=>!value||!withinScope(value,options)))throw new Error('Startpaden moeten binnen dezelfde website en veilige URL-scope liggen.');
    return options;
}
async function validateLocalCertificate(options) {
    if(!options.allowLocalCertificate)return;
    const host=new URL(options.url).hostname.replace(/^\[|\]$/g,'');
    if(!['localhost','127.0.0.1','::1'].includes(host)&&!host.endsWith('.tst')&&!host.endsWith('.test')&&!host.endsWith('.local'))throw new Error('De certificaatuitzondering is alleen voor een lokale testsite.');
    const addresses=await dns.lookup(host,{all:true});
    if(!addresses.length||addresses.some(item=>item.address!=='::1'&&!item.address.startsWith('127.')))throw new Error('De lokale certificaatuitzondering vereist uitsluitend loopback-adressen.');
}
function validateOutput(output) {
    const directory=path.resolve(output);
    const relative=path.relative(ROOT,directory);
    if(!relative||(!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative)&&relative!=='output'&&!relative.startsWith('output'+path.sep)))throw new Error('Bewaar rapporten in output/ of buiten de themabron.');
    if(fs.existsSync(directory)) {
        if(fs.lstatSync(directory).isSymbolicLink()||!fs.statSync(directory).isDirectory())throw new Error('De rapportmap moet een echte map zijn.');
        const entries=fs.readdirSync(directory);
        if(entries.length) {
            let previous;try{previous=JSON.parse(fs.readFileSync(path.join(directory,'report.json'),'utf8'));}catch{}
            if(previous?.format!==FORMAT)throw new Error('De uitvoermap bevat bestaande bestanden die geen auditrapport zijn. Kies een eigen lege rapportmap.');
        }
    }
    return directory;
}
function escapeHtml(value) {return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
function htmlLink(value) {const url=normalizeUrl(value);return url?`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`:escapeHtml(String(value||'').slice(0,200));}
function renderHtml(report) {
    const s=report.summary;
    const title=s.errors?'Fouten gevonden':s.warnings?'Aandachtspunten':'Geen bevindingen binnen de gecontroleerde scope';
    const rows=report.findings.map(item=>`<tr data-level="${escapeHtml(item.severity)}"><td>${item.severity==='error'?'Fout':'Aandachtspunt'}</td><td><strong>${escapeHtml(item.code)}</strong><br>${escapeHtml(item.message)}</td><td>${htmlLink(item.page||item.url)}<br><small>${escapeHtml(item.viewport||'')} ${escapeHtml(item.element||'')}</small>${item.page&&item.url!==item.page?'<br>'+htmlLink(item.url):''}</td></tr>`).join('');
    const pages=report.pages.map(page=>`<tr><td>${htmlLink(page.url)}</td><td>${escapeHtml(page.viewport)}</td><td>${page.status??'—'}</td><td>${page.images.length}</td></tr>`).join('');
    return `<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Oplevercontrole — ${escapeHtml(new URL(report.url).host)}</title><style>body{font:16px/1.55 system-ui,sans-serif;color:#20252d;background:#f4f6f8;margin:0}main{max-width:1180px;margin:auto;padding:32px 20px}h1{line-height:1.15}a{color:#2049b5;overflow-wrap:anywhere}section{background:white;padding:24px;border:1px solid #dae0e7;border-radius:8px;margin:24px 0}.counts{display:flex;flex-wrap:wrap;gap:12px}.counts span{padding:12px 18px;background:#e9edf4;border-radius:6px}.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;padding:12px;border-bottom:1px solid #dae0e7}td:nth-child(2){min-width:220px}small{color:#526073}input,select{font:inherit;padding:8px;margin:6px 10px 12px 0}tr[data-level=error] td:first-child{color:#a61c2a;font-weight:700}tr[hidden]{display:none}</style><main><h1>Technische oplevercontrole</h1><p>${htmlLink(report.url)}<br><small>${escapeHtml(new Intl.DateTimeFormat('nl-NL',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Amsterdam'}).format(new Date(report.createdAt)))} · ${escapeHtml(report.version)}</small></p><section><h2>${title}</h2><div class="counts"><span>${s.errors} fouten</span><span>${s.warnings} aandachtspunten</span><span>${s.uniquePages} URL’s / ${s.pagesRendered??report.pages.length} paginaweergaven</span><span>${s.linksChecked} interne links</span><span>${s.imagesInspected} beeldverwijzingen</span></div><p>Scope: ${escapeHtml(report.scopePath)} · desktop en mobiel · beeldgrens ${report.options.imageBudgetKb} kB. ${s.limitsReached.length?'Scanbegrenzing bereikt: '+escapeHtml(s.limitsReached.join(', '))+'.':'Geen ingestelde scanlimiet bereikt.'}</p><p>Dit rapport is geen automatische goedkeuring voor productie. Formulieren en menu’s worden niet aangeklikt; visuele ontwerpcontrole, mail, taalinstellingen en hosting blijven apart te controleren. Externe assets worden alleen gecontroleerd wanneer hun origin is opgegeven. Niet-HTTP-links, beschermde acties en niet-ontdekte pagina’s vallen buiten deze scan.</p></section><section><h2>Bevindingen</h2><label>Toon <select id="level"><option value="">Alles</option><option value="error">Fouten</option><option value="warning">Aandachtspunten</option></select></label><label>Zoeken <input id="search" type="search" placeholder="Pagina of bevinding"></label><div class="scroll"><table><thead><tr><th>Soort</th><th>Controle</th><th>Vindplaats / doel</th></tr></thead><tbody id="findings">${rows||'<tr><td colspan="3">Geen bevindingen.</td></tr>'}</tbody></table></div></section><section><h2>Gecontroleerde pagina’s</h2><div class="scroll"><table><thead><tr><th>URL</th><th>Weergave</th><th>HTTP</th><th>Beelden</th></tr></thead><tbody>${pages}</tbody></table></div><p>Overgeslagen links: ${escapeHtml(JSON.stringify(report.skippedLinks))}. Ruwe metingen en exacte grenzen staan in report.json naast dit bestand.</p></section></main><script>const level=document.getElementById('level'),search=document.getElementById('search');function filter(){for(const row of document.querySelectorAll('#findings tr[data-level]'))row.hidden=(level.value&&row.dataset.level!==level.value)||!row.textContent.toLowerCase().includes(search.value.toLowerCase())}level.addEventListener('change',filter);search.addEventListener('input',filter);</script></html>`;
}
function writeReports(report,output) {
    const directory=validateOutput(output);fs.mkdirSync(directory,{recursive:true});
    fs.writeFileSync(path.join(directory,'report.json'),JSON.stringify(report,null,2)+'\n');
    fs.writeFileSync(path.join(directory,'index.html'),renderHtml(report));
    return directory;
}

async function collectPage(page,options) {
    return page.evaluate(async ({maxImages,timeout})=>{
        // IntersectionObserver also respects horizontal clipping inside sliders.
        const seen=new WeakSet(),tracked=new WeakSet();
        const observer=new IntersectionObserver(entries=>{
            for(const entry of entries)if(entry.isIntersecting&&entry.intersectionRatio>0&&getComputedStyle(entry.target).visibility!=='hidden')seen.add(entry.target);
        },{threshold:.01});
        const track=()=>{for(const image of document.images)if(!tracked.has(image)){tracked.add(image);observer.observe(image);}};
        try {
            let lastY=0;
            for(let step=0;step<=20;step++) {
                track();lastY=step*innerHeight;window.scrollTo(0,lastY);
                await new Promise(resolve=>setTimeout(resolve,60));
                if(lastY+innerHeight>=document.documentElement.scrollHeight)break;
            }
            track();
            await Promise.all([...document.images].filter(img=>seen.has(img)&&!img.complete).map(img=>new Promise(resolve=>{
                const finish=()=>{clearTimeout(timer);img.removeEventListener('load',finish);img.removeEventListener('error',finish);resolve();};
                const timer=setTimeout(finish,Math.min(timeout,3000));img.addEventListener('load',finish,{once:true});img.addEventListener('error',finish,{once:true});
            })));
            const size=url=>performance.getEntriesByName(url).filter(e=>e.entryType==='resource').at(-1)?.encodedBodySize||null;
            const images=[...document.images].map((img,index)=>{
                const style=getComputedStyle(img),r=img.getBoundingClientRect();
                const hasSource=!!(img.currentSrc||img.getAttribute('src')||img.getAttribute('srcset')||img.closest('picture')?.querySelector('source[srcset]'));
                const url=hasSource?(img.currentSrc||(!img.srcset?img.src:'')):'';
                return {kind:'img',element:img.id?'#'+img.id:'img '+(index+1),url,hasSource,width:img.getAttribute('width'),height:img.getAttribute('height'),complete:img.complete,naturalWidth:img.naturalWidth,seenInViewport:seen.has(img),visible:style.display!=='none'&&style.visibility!=='hidden'&&r.width>0&&r.height>0,bytes:size(url)};
            });
            const elements=[...document.querySelectorAll('body *')];let imageSets=0;
            for(const element of elements.slice(0,5000)) {
                const style=getComputedStyle(element),r=element.getBoundingClientRect();
                if(style.display==='none'||style.visibility==='hidden'||!r.width||!r.height)continue;
                if(style.backgroundImage.includes('image-set(')){imageSets++;continue;}
                for(const match of style.backgroundImage.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/g)){
                    const url=(match[1]??match[2]??match[3]).trim();
                    images.push({kind:'background',element:element.id?'#'+element.id:element.tagName.toLowerCase()+' achtergrond',url,hasSource:true,visible:true,bytes:size(url)});
                }
            }
            return {title:document.title,links:[...document.querySelectorAll('a[href]')].map(a=>{try{return new URL(a.getAttribute('href'),document.baseURI).href;}catch{return a.getAttribute('href');}}),images:images.slice(0,maxImages),imageLimit:images.length>maxImages,elementLimit:elements.length>5000,imageSets,scrollLimited:lastY+innerHeight<document.documentElement.scrollHeight};
        } finally {observer.disconnect();}
    },{maxImages:options.maxImages,timeout:options.timeout});
}

async function runAudit(options) {
    await validateLocalCertificate(options);validateOutput(options.output);
    const {chromium,request}=require('@playwright/test');
    const browser=await chromium.launch({channel:options.channel,headless:true});
    const report={format:FORMAT,version:JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'))).version,url:options.url,scopePath:options.scopePath,seedUrls:options.seeds,browserVersion:browser.version(),createdAt:new Date().toISOString(),options:{maxPages:options.maxPages,maxLinks:options.maxLinks,maxRequests:options.maxRequests,maxImages:options.maxImages,imageBudgetKb:options.imageBudgetKb,timeout:options.timeout,channel:options.channel,scrollSteps:20,backgroundElements:5000,assetOrigins:options.assetOrigins,allowLocalCertificate:options.allowLocalCertificate},pages:[],findings:[],links:[],skippedLinks:{},summary:{errors:0,warnings:0,uniquePages:0,linksChecked:0,imagesInspected:0,limitsReached:[]}};
    const findings=new Set(),limits=new Set(),probeCache=new Map(),linkSeen=new Set(),queue=[...new Set(options.seeds)],queued=new Set(queue);
    let requestCount=0;
    const add=item=>{const key=JSON.stringify([item.code,item.page,item.url,item.viewport,item.element]);if(!findings.has(key)){findings.add(key);report.findings.push(item);}};
    const limit=(name,page)=>{if(!limits.has(name)){limits.add(name);add({code:'scan_limit',severity:'warning',url:page,page,message:'Scanbegrenzing bereikt: '+name+'. Niet alles is gecontroleerd.'});}};
    const strictRequest=await request.newContext({ignoreHTTPSErrors:false,timeout:options.timeout});
    const contexts=[];
    try {
        for(const viewport of VIEWPORTS) {
            const context=await browser.newContext({...Object.fromEntries(Object.entries(viewport).filter(([key])=>key!=='name')),ignoreHTTPSErrors:options.allowLocalCertificate,serviceWorkers:'block'});
            await context.routeWebSocket('**/*',socket=>socket.close());
            await context.route('**/*',route=>{
                const req=route.request(),url=normalizeUrl(req.url());
                if(!url||!['GET','HEAD'].includes(req.method())||!withinScope(url,options,true))return route.abort();
                if(req.isNavigationRequest()&&!withinScope(url,options))return route.abort();
                return route.continue();
            });
            const page=await context.newPage(),responses=new Map();
            page.on('response',response=>{
                if(response.request().resourceType()!=='image')return;
                for(let req=response.request();req;req=req.redirectedFrom())responses.set(req.url(),response);
            });
            contexts.push({context,page,responses,name:viewport.name});
        }
        async function probe(url,kind,context) {
            const key=kind+':'+url;if(probeCache.has(key))return probeCache.get(key);
            const work=(async()=>{
                let current=url;
                for(let count=0;count<6;count++) {
                    if(!withinScope(current,options,kind==='image'))return {url:current,skipped:'doel valt buiten de opgegeven scope'};
                    if(requestCount>=options.maxRequests){limit('HTTP-controleaanvragen',url);return {url:current,skipped:'HTTP-aanvraaglimiet bereikt'};}
                    const client=new URL(current).origin===new URL(options.url).origin?context.request:strictRequest;
                    let response;
                    try {
                        requestCount++;
                        response=await client.head(current,{maxRedirects:0,timeout:options.timeout});
                        if([400,403,405,501].includes(response.status())) {
                            await response.dispose();
                            if(requestCount>=options.maxRequests){limit('HTTP-controleaanvragen',url);return {url:current,skipped:'HTTP-aanvraaglimiet bereikt'};}
                            requestCount++;response=await client.get(current,{maxRedirects:0,timeout:options.timeout,headers:{Range:'bytes=0-1023'}});
                        }
                        const status=response.status(),headers=response.headers();await response.dispose();
                        if(status>=300&&status<400&&headers.location) {
                            const target=normalizeUrl(headers.location,current);
                            if(!target)return {url:current,status,skipped:'ongeldige redirect'};
                            current=target;continue;
                        }
                        const total=headers['content-range']?.match(/\/(\d+)$/)?.[1]||headers['content-length'];
                        return {url:current,status,type:headers['content-type']||'',bytes:total&&Number.isFinite(Number(total))?Number(total):null};
                    } catch(error) {if(response)await response.dispose().catch(()=>{});return {url:current,status:0,networkError:String(error.message).split('\n')[0]};}
                }
                return {url:current,status:0,networkError:'Te veel redirects of een redirectlus.'};
            })();
            probeCache.set(key,work);return work;
        }
        let index=0;
        while(index<queue.length&&index<options.maxPages) {
            const url=queue[index++];
            for(const {context,page,responses,name} of contexts) {
                const record={url,viewport:name,status:null,rendered:false,images:[]};report.pages.push(record);
                try {
                    const check=await probe(url,'link',context);
                    if(check.skipped){add({code:'page_unchecked',severity:'warning',page:url,url:check.url,viewport:name,message:check.skipped});continue;}
                    if(check.networkError||check.status>=400){record.status=check.status;add({code:'page_unreachable',severity:'error',page:url,url,viewport:name,message:check.networkError||`Pagina geeft HTTP ${check.status}.`});continue;}
                    if(check.type&&!/text\/html|application\/xhtml/i.test(check.type)){record.status=check.status;continue;}
                    responses.clear();
                    const response=await page.goto(check.url,{waitUntil:'load',timeout:options.timeout});record.status=response?.status()||0;record.rendered=true;
                    if(record.status>=400)add({code:'page_http',severity:'error',page:url,url:page.url(),viewport:name,message:`Pagina geeft in de browser HTTP ${record.status}.`});
                    const data=await collectPage(page,options);record.title=data.title;record.finalUrl=page.url();
                    if(data.imageLimit)limit('beelden per pagina',url);
                    if(data.elementLimit)limit('CSS-achtergrondelementen',url);
                    if(data.scrollLimited)limit('scrollbereik',url);
                    if(data.imageSets)add({code:'css_image_set_unchecked',severity:'warning',page:url,url,viewport:name,message:'CSS image-set aangetroffen; de gekozen achtergrondvariant moet apart worden gecontroleerd.'});
                    for(const image of data.images) {
                        image.url=image.url?normalizeUrl(image.url,page.url())||image.url:'';
                        if(image.url?.startsWith('data:')) {
                            const comma=image.url.indexOf(','),header=image.url.slice(0,comma),payload=image.url.slice(comma+1);
                            image.bytes=header.includes(';base64')?Buffer.byteLength(payload,'base64'):Buffer.byteLength(payload);image.status=200;image.url='inline data-afbeelding';
                        } else if(image.url?.startsWith('blob:')){image.status=200;image.bytes=null;image.skipped='tijdelijke blob-afbeelding';}
                        else if(image.url) {
                            const target=normalizeUrl(image.url);
                            if(!target||!withinScope(target,options,true))image.skipped=target&&unsafeUrl(target)?'beschermde URL of actie wordt niet opgevraagd':'extern beeld; geef de CDN-origin expliciet op indien gewenst';
                            else {
                                const observed=responses.get(target);const measured=image.bytes;
                                if(observed) {
                                    const headers=await observed.allHeaders();
                                    image.status=observed.status();image.type=headers['content-type']||'';
                                    image.bytes=measured||(headers['content-length']!==undefined?Number(headers['content-length']):null);
                                    image.bytesSource=measured?'resource-timing':image.bytes!==null?'content-length':'unknown';
                                    // A local browser certificate exception must not hide an invalid CDN certificate.
                                    if(options.allowLocalCertificate&&new URL(target).origin!==new URL(options.url).origin) {
                                        const strict=await probe(target,'image',context);
                                        if(strict.networkError)image.networkError=strict.networkError;
                                        if(strict.skipped)image.skipped=strict.skipped;
                                    }
                                } else {
                                    const check=await probe(target,'image',context);Object.assign(image,check);
                                    image.bytes=measured||(check.bytes??null);image.bytesSource=measured?'resource-timing':image.bytes!==null?'content-length':'unknown';
                                }
                            }
                        }
                        for(const finding of imageFindings(image,options.imageBudgetKb*1024))add({...finding,page:url,url:image.url||url,viewport:name,element:image.element});
                        record.images.push(image);
                    }
                    for(const href of data.links) {
                        const target=normalizeUrl(href,page.url());
                        if(!target||!withinScope(target,options)) {const reason=!target?'niet-HTTP of ongeldige URL':'extern/buiten scope of beschermde actie';report.skippedLinks[reason]=(report.skippedLinks[reason]||0)+1;continue;}
                        if(linkSeen.has(target))continue;
                        if(linkSeen.size>=options.maxLinks){limit('interne links',url);continue;}
                        linkSeen.add(target);
                        const check=await probe(target,'link',context);report.links.push({requestedUrl:target,from:url,...check});
                        if(check.skipped)add({code:'link_unchecked',severity:'warning',page:url,url:target,message:check.skipped});
                        else if(check.networkError||check.status>=400)add({code:'link_unreachable',severity:'error',page:url,url:target,message:check.networkError||`Interne link geeft HTTP ${check.status}.`});
                        else if((!check.type||/text\/html|application\/xhtml/i.test(check.type))&&!queued.has(check.url)) {queue.push(check.url);queued.add(check.url);}
                    }
                } catch(error) {add({code:'page_scan_failed',severity:'error',page:url,url,viewport:name,message:String(error.message).split('\n')[0]});}
            }
        }
        if(index<queue.length)limit('pagina’s',options.url);
    } finally {
        await Promise.allSettled(contexts.map(item=>item.context.close()));await strictRequest.dispose().catch(()=>{});await browser.close().catch(()=>{});
    }
    report.summary={errors:report.findings.filter(f=>f.severity==='error').length,warnings:report.findings.filter(f=>f.severity==='warning').length,uniquePages:new Set(report.pages.filter(p=>p.rendered).map(p=>p.url)).size,pagesRendered:report.pages.filter(p=>p.rendered).length,linksDiscovered:linkSeen.size,linksChecked:report.links.filter(link=>!link.skipped).length,linksUnchecked:report.links.filter(link=>link.skipped).length,imagesInspected:report.pages.reduce((n,p)=>n+p.images.length,0),statusRequests:requestCount,limitsReached:[...limits]};
    writeReports(report,options.output);return report;
}

async function main(args) {
    const options=parseArgs(args);
    if(options.help){console.log('Gebruik: npm run audit:site -- --url https://site.tst/ [--allow-local-certificate]\nOpties: --output MAP, --path PAD (herhaalbaar), --asset-origin ORIGIN (herhaalbaar), --max-pages 30, --max-links 500, --max-requests 1000, --max-images 200, --image-budget-kb 500, --timeout 15000, --channel chrome|chromium, --fail-on-warning.');return 0;}
    if(Number(process.versions.node.split('.')[0])<22)throw new Error('Gebruik Node.js 22 of nieuwer.');
    const report=await runAudit(options);
    console.log(`${report.summary.uniquePages} URL’s, ${report.summary.errors} fouten, ${report.summary.warnings} aandachtspunten.\nRapport: ${path.resolve(options.output,'index.html')}`);
    return report.summary.errors||options.failOnWarning&&report.summary.warnings?1:0;
}
module.exports={normalizeUrl,unsafeUrl,withinScope,positiveDimension,imageFindings,parseArgs,validateLocalCertificate,validateOutput,renderHtml,writeReports,runAudit,main,FORMAT};
if(require.main===module)main(process.argv.slice(2)).then(code=>{process.exitCode=code;}).catch(error=>{console.error(error.message);process.exitCode=2;});
