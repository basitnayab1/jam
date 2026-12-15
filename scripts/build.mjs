import {readFile, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFile(path.join(root, file), 'utf8');
const write = (file, value) => writeFile(path.join(root, file), value, 'utf8');
const origin = 'https://www.quicktvpakage.uk';
const title = '4K & 8K TV Packages UK | QuickTV Pakage';
const description = 'Compare UK TV packages: 4K from £16 for 1 month, £45 for 6 months or £60 yearly. Explore the £80 yearly 8K plan and order with QuickTV Pakage on WhatsApp.';
const videos = JSON.parse(await read('src/videos.json'));
const pages = JSON.parse(await read('src/pages.json'));
const supportPages = JSON.parse(await read('src/support-pages.json'));
const allPages = [...pages, ...supportPages];
const movies=JSON.parse(await read('src/movies.json'));
const articles=JSON.parse(await read('src/articles.json'));
const analytics=JSON.parse(await read('src/analytics.json'));
if(!/^G-[A-Z0-9]+$/.test(analytics.measurementId))throw new Error('Invalid GA4 measurement ID');
await write('dist/analytics.js',(await read('src/analytics.js')).replace('__MEASUREMENT_ID__',analytics.measurementId));
await write('dist/cinema.js',(await read('src/cinema.js')).replace('__MOVIES__',JSON.stringify(movies)));
await write('dist/cinema-ring.js',await read('src/cinema-ring.js'));
await write('dist/device-checklist.js',await read('src/device-checklist.js'));
await write('dist/watch-guide.js',await read('src/watch-guide.js'));
// Keep the existing cascade order while avoiding seven blocking stylesheet requests.
const styleSources=['fonts.css','template-base.css','style.css','blocks.css','pages.css','motion.css','cinema.css','analytics.css'];
await write('dist/site.css',(await Promise.all(styleSources.map(file=>read('dist/'+file)))).join('\n'));
const motionVersion=createHash('sha256').update(await read('dist/motion.css')).update(await read('dist/motion.js')).update(await read('dist/cinema.css')).update(await read('dist/cinema.js')).update(await read('dist/cinema-ring.js')).update(await read('dist/pages.css')).update(await read('dist/blocks.css')).update(await read('dist/style.css')).update(await read('dist/analytics.js')).update(await read('dist/analytics.css')).update(await read('dist/site.css')).update(await read('dist/device-checklist.js')).update(await read('dist/watch-guide.js')).digest('hex').slice(0,10);
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const header = await read('src/shared/header.html');
const footer = await read('src/shared/footer.html') + await read('src/shared/analytics-consent.html');
const org = {'@type':'Organization','@id':`${origin}/#organization`,name:'QuickTV Pakage',url:origin+'/',logo:{'@type':'ImageObject',url:origin+'/assets/icon-512.png',width:512,height:512},telephone:'+44 7754 271228',areaServed:{'@type':'Country',name:'United Kingdom'},contactPoint:{'@type':'ContactPoint',telephone:'+44 7754 271228',contactType:'customer service',areaServed:'GB',availableLanguage:'English'}};
const website = {'@type':'WebSite','@id':`${origin}/#website`,url:origin+'/',name:'QuickTV Pakage',inLanguage:'en-GB',publisher:{'@id':org['@id']}};
const jsonld = graph => `<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph},null,2).replaceAll('<','\\u003c')}</script>`;
function head({pageTitle=title,pageDescription=description,url=origin+'/',image='https://www.quicktvpakage.uk/assets/quicktv-share-v2.png',prefix='',graph=[],ogType='website',robots='index,follow,max-image-preview:large,max-video-preview:-1'}={}) {
  return `<!doctype html><html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-site-verification" content="jm0z51GgrVRIVNc9d3rKNw9nDFOSbk3SHnVtFM48gTM">
<title>${escape(pageTitle)}</title><meta name="description" content="${escape(pageDescription)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${url}"><meta name="theme-color" content="#0a1016">
<meta property="og:type" content="${ogType}"><meta property="og:locale" content="en_GB">
<meta property="og:url" content="${url}"><meta property="og:site_name" content="QuickTV Pakage">
<meta property="og:title" content="${escape(pageTitle)}"><meta property="og:description" content="${escape(pageDescription)}">
<meta property="og:image" content="${image}"><meta property="og:image:secure_url" content="${image}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="QuickTV Pakage logo — 4K and 8K TV packages in the United Kingdom">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(pageTitle)}">
<meta name="twitter:description" content="${escape(pageDescription)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="QuickTV Pakage logo">
<link rel="icon" href="${prefix}favicon.ico" sizes="any">
<link rel="icon" href="${prefix}assets/favicon-64.png" type="image/png" sizes="64x64">
<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${prefix}assets/apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="${prefix}site.webmanifest">
<link rel="preload" href="${prefix}assets/fonts/dm-sans-latin-variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${prefix}assets/fonts/manrope-latin-variable.woff2" as="font" type="font/woff2" crossorigin>
${url===origin+'/'?'<link rel="preload" as="image" href="'+prefix+'assets/mountains-mobile.webp" media="(max-width:800px)" fetchpriority="high"><link rel="preload" as="image" href="'+prefix+'assets/mountains.webp" media="(min-width:801px)" fetchpriority="high">':''}
<link rel="stylesheet" href="${prefix}site.css?v=${motionVersion}"><script src="${prefix}cinema.js?v=${motionVersion}" defer></script><script src="${prefix}app.js" defer></script><script src="${prefix}motion.js?v=${motionVersion}" defer></script><script src="${prefix}analytics.js?v=${motionVersion}" defer></script>${url===origin+'/your-device/'?`<script src="${prefix}device-checklist.js?v=${motionVersion}" defer></script>`:''}${url.startsWith(origin+'/guides/')?`<script src="${prefix}watch-guide.js?v=${motionVersion}" defer></script>`:''}${jsonld(graph)}</head><body><a class="skip-link" href="#main">Skip to content</a>`;
}
function chatLinks(html) {
  return html.replace(/<a\b([^>]*?)data-chat="([^"]*)"([^>]*)>/g, (_,before,message,after) => {
    const decoded = message.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"');
    const href = 'https://wa.me/447754271228?text='+encodeURIComponent(decoded);
    return `<a${before}data-chat="${message}"${after} href="${escape(href)}" target="_blank" rel="noopener noreferrer">`;
  });
}
function sharedAt(html,prefix,active='') {
  return html.replace(/href="([^"]*)"/g,(_,href)=>{
    if(/^(https?:|tel:|mailto:|data:)/.test(href))return `href="${href}"`;
    const target=href==='./'?(prefix||'./'):prefix+href;
    return `href="${target}"${href===active+'/'?' aria-current="page"':''}`;
  });
}
function blockAt(html,prefix) {
  return html.replace(/\b(src|poster|href)="((?:assets|guides|blog)\/[^\"]*)"/g,`$1="${prefix}$2"`);
}
const offers = [['4K 1 month',16,'1-month 4K TV package'],['4K 6 months',45,'6-month 4K TV package'],['4K 12 months',60,'12-month 4K TV package'],['8K 12 months',80,'12-month 8K TV package']].map(([name,price,note])=>({'@type':'Offer',name,price,priceCurrency:'GBP',url:origin+'/tv-packages/#plans',description:note,seller:{'@id':org['@id']}}));
const homeGraph = [org,website,{'@type':'WebPage','@id':origin+'/#webpage',url:origin+'/',name:title,description,inLanguage:'en-GB',isPartOf:{'@id':website['@id']},about:{'@id':origin+'/#service'}},{'@type':'Service','@id':origin+'/#service',name:'QuickTV Pakage TV packages',serviceType:'4K and 8K TV subscription packages',provider:{'@id':org['@id']},areaServed:{'@type':'Country',name:'United Kingdom'},offers}];
const order = ['hero','quality-strip','cinema','sports','plans','videos','compare','devices','experience','setup','faq','closing'];
const blocksByName = {};
for(const name of order) {
  let block = await read(`src/blocks/${name}.html`);
  block=block.replace(/^<(section|div)\b/,`<$1 data-block="${name}"`);
  blocksByName[name]=block;
}
const stackingBlocks=['compare','devices','experience','setup'];
const homeSections=order.map(name=>{
  if(name===stackingBlocks[0])return `<div class="section-stack" data-section-stack aria-label="Compare packages and prepare your setup">\n${stackingBlocks.map((block,index)=>`<div class="stack-sheet" data-stack-sheet style="--stack-order:${index+1}"><div class="stack-sheet-surface">${blocksByName[block]}</div></div>`).join('\n')}\n</div>`;
  if(stackingBlocks.includes(name))return '';
  return `<!-- BLOCK: ${name} -->\n${blocksByName[name]}`;
}).filter(Boolean).join('\n');
await write('dist/index.html',chatLinks(head({graph:homeGraph})+sharedAt(header,'')+'<main id="main">\n'+homeSections+'</main>'+sharedAt(footer,'')+'</body></html>\n'));

for(const page of allPages) {
  const prefix='../';
  const url=`${origin}/${page.slug}/`;
  const breadcrumb={'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:page.label,item:url}]};
  const webPage={'@type':page.schemaType||(page.slug==='video-guides'?'CollectionPage':'WebPage'),'@id':url+'#webpage',url,name:page.title,description:page.description,inLanguage:'en-GB',isPartOf:{'@id':website['@id']},breadcrumb:{'@id':breadcrumb['@id']},publisher:{'@id':org['@id']},about:{'@id':org['@id']}};
  if(page.modified)webPage.dateModified=page.modified;
  const graph=[org,website,webPage,breadcrumb];
  if(page.slug==='tv-packages')graph.push(homeGraph.find(x=>x['@type']==='Service'));
  if(page.slug==='video-guides')graph.push({'@type':'ItemList',name:'QuickTV Pakage video guides',itemListElement:videos.map((video,i)=>({'@type':'ListItem',position:i+1,name:video.name,url:`${origin}/guides/${video.slug}/`}))});
  const template=(await read(`src/pages/${page.slug}.html`)).replace('{{device-checklist}}',await read('src/shared/device-checklist.html'));
  const content=template.replace(/\{\{([\w-]+)\}\}/g,(_,name)=>{
    if(!blocksByName[name])throw new Error(`Unknown block ${name} in ${page.slug}`);
    return blockAt(blocksByName[name],prefix);
  });
  await mkdir(path.join(root,'dist',page.slug),{recursive:true});
  await write(`dist/${page.slug}/index.html`,chatLinks(head({pageTitle:page.title,pageDescription:page.description,url,prefix,graph})+sharedAt(header,prefix,page.slug)+`<main id="main" class="standalone-page" data-page="${page.slug}">${content}</main>`+sharedAt(footer,prefix)+'</body></html>\n'));
}

for(const video of videos) {
  const prefix='../../';
  const url=`${origin}/guides/${video.slug}/`;
  const base=`${origin}/assets/videos/${video.slug}`;
  const seconds=value=>{const [minutes,seconds]=value.split(':').map(Number);return minutes*60+seconds;};
  const durationSeconds=Number(/^PT(\d+)S$/.exec(video.duration)?.[1]);
  const chapters=video.transcript.map((entry,index)=>({...entry,start:seconds(entry.time),end:video.transcript[index+1]?seconds(video.transcript[index+1].time):durationSeconds}));
  if(chapters.some(entry=>!Number.isFinite(entry.start)||entry.start<0||entry.end<=entry.start||entry.end>durationSeconds))throw new Error('Invalid chapter times in '+video.slug);
  // Google key-moment markup requires at least 30 seconds; shorter guides keep user-facing seek links.
  const videoSchema={'@type':'VideoObject','@id':url+'#video',name:video.name,description:video.description,thumbnailUrl:[base+'.webp'],uploadDate:video.uploadDate,duration:video.duration,contentUrl:base+'.mp4',inLanguage:'en-GB',publisher:{'@id':org['@id']},transcript:video.transcript.map(x=>x.title+'. '+x.text).join(' '),mainEntityOfPage:url,...(durationSeconds>=30?{hasPart:chapters.map(entry=>({'@type':'Clip',name:entry.title,startOffset:entry.start,endOffset:entry.end,url:url+'?t='+entry.start}))}:{})};
  const breadcrumb={'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'Video guides',item:origin+'/video-guides/'},{'@type':'ListItem',position:3,name:video.name,item:url}]};
  const graph=[org,website,{'@type':'WebPage','@id':url+'#webpage',url,name:video.name,description:video.description,inLanguage:'en-GB',isPartOf:{'@id':website['@id']},mainEntity:{'@id':videoSchema['@id']},breadcrumb:{'@id':breadcrumb['@id']}},videoSchema,breadcrumb];
  const other=videos.find(x=>x.slug!==video.slug);
  const main=`<main id="main" class="wrap guide-page watch-page">
<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="../../">Home</a><span aria-hidden="true">/</span><a href="../../video-guides/">Video guides</a></nav>
<header class="watch-heading"><div class="eyebrow">WATCH THE GUIDE · 24 SECONDS</div><h1>Watch: ${escape(video.heading)}</h1></header>
<div class="guide-player" id="watch-player"><video data-watch-video src="${base}.mp4" autoplay muted loop controls playsinline preload="auto" width="1280" height="720" poster="${prefix}assets/videos/${video.slug}.webp" aria-label="${escape(video.name)}"><track kind="captions" src="${prefix}assets/videos/${video.slug}.vtt" srclang="en" label="English">Your browser does not support embedded video. <a href="${prefix}assets/videos/${video.slug}.mp4">Open the MP4 guide</a>.</video></div>
<p class="guide-lead">${escape(video.description)}</p>
<nav class="watch-chapters" aria-label="Video chapters">${chapters.map(entry=>`<a href="?t=${entry.start}" data-watch-time="${entry.start}"><span>${entry.time}</span> ${escape(entry.title)}</a>`).join('')}</nav><p class="watch-status" data-watch-status role="status" aria-live="polite"></p>
<p class="media-note">An original QuickTV Pakage guide. No audio; English captions and the complete transcript are provided below.</p>
<section class="guide-transcript" aria-labelledby="transcript-title"><div class="eyebrow">READ AT YOUR OWN PACE</div><h2 id="transcript-title">The full transcript</h2>${video.transcript.map(entry=>`<article><span class="transcript-time">${entry.time}</span><div><h3>${escape(entry.title)}</h3><p>${escape(entry.text)}</p></div></article>`).join('')}</section>
<div class="guide-next"><div><h2>Ready for the next step?</h2><p>Compare the plans, then talk to us about your setup.</p></div><div class="guide-actions"><a class="button" href="../../tv-packages/">Compare TV packages</a><a class="text-link lime" href="../${other.slug}/">${escape(other.name)}</a></div></div></main>`;
  await mkdir(path.join(root,'dist/guides',video.slug),{recursive:true});
  await write(`dist/guides/${video.slug}/index.html`,chatLinks(head({pageTitle:'Watch: '+video.heading+' | QuickTV Pakage',pageDescription:video.seoDescription,url,prefix,graph})+sharedAt(header,prefix,'video-guides')+main+sharedAt(footer,prefix)+'</body></html>\n'));
}
const displayDate = date => new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
const latestArticleDate = articles.map(article=>article.modified||article.date).sort().at(-1);
const articleCards=(prefix)=>articles.map(article=>`<article class="reading-card"><span class="reading-category">${escape(article.category)}</span><h2><a href="${prefix}${article.slug}/">${escape(article.title)}</a></h2><p>${escape(article.summary)}</p><time class="reading-date" datetime="${article.date}">${displayDate(article.date)}</time>${article.modified?`<span class="reading-date">Updated ${displayDate(article.modified)}</span>`:''}<a class="text-link lime" href="${prefix}${article.slug}/">Read the guide <span aria-hidden="true">→</span></a></article>`).join('');
const blogUrl=origin+'/blog/';
const blogDescription='Practical UK TV buying guides: compare package prices and durations, understand 4K vs 8K, check your streaming device and troubleshoot buffering before changing your plan.';
const blogGraph=[org,website,{'@type':'CollectionPage','@id':blogUrl+'#webpage',url:blogUrl,name:'TV Buying Guides | QuickTV Pakage',description:blogDescription,isPartOf:{'@id':website['@id']}},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'TV buying guides',item:blogUrl}]},{'@type':'ItemList',name:'TV buying guides',itemListElement:articles.map((article,i)=>({'@type':'ListItem',position:i+1,name:article.title,url:blogUrl+article.slug+'/'}))}];
await mkdir(path.join(root,'dist/blog'),{recursive:true});
await write('dist/blog/index.html',chatLinks(head({pageTitle:'TV Buying Guides: Packages, 4K & 8K | QuickTV Pakage',pageDescription:blogDescription,url:blogUrl,prefix:'../',graph:blogGraph})+sharedAt(header,'../')+`<main id="main" class="standalone-page"><section class="page-intro wrap"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="../">Home</a><span aria-hidden="true">/</span><span aria-current="page">TV buying guides</span></nav><div class="eyebrow">Read Before You Choose</div><h1>TV Buying Guides.<br><em>A Clearer Choice.</em></h1><p>Compare the cost, understand the picture quality, prepare your device and work through common playback problems.</p></section><section class="wrap reading-grid" aria-label="TV buying articles">${articleCards('')}</section><section class="wrap page-contact"><div><h2>Ready To Compare?</h2><p>See the current prices, then ask about your device and preferred content.</p></div><a class="button" href="../tv-packages/">Compare TV packages</a></section></main>`+sharedAt(footer,'../')+'</body></html>\n'));
for(const article of articles){
 const prefix='../../',url=blogUrl+article.slug+'/';
 const body=await read(`src/articles/${article.slug}.html`);
 const words=body.replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length;
 const minutes=Math.max(1,Math.ceil(words/220));
 const articleSchema={'@type':'BlogPosting','@id':url+'#article',headline:article.title,description:article.description,image:[origin+'/assets/quicktv-share-v2.png'],datePublished:article.date+'T00:00:00+00:00',dateModified:(article.modified||article.date)+'T00:00:00+00:00',author:{'@id':org['@id']},publisher:{'@id':org['@id']},mainEntityOfPage:url,inLanguage:'en-GB',wordCount:words,articleSection:article.category};
 const graph=[org,website,{'@type':'WebPage','@id':url+'#webpage',url,name:article.title,isPartOf:{'@id':website['@id']},mainEntity:{'@id':articleSchema['@id']}},articleSchema,{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'TV buying guides',item:blogUrl},{'@type':'ListItem',position:3,name:article.title,item:url}]}];
 const related=(article.related||articles.filter(item=>item.slug!==article.slug).slice(0,2).map(item=>item.slug)).map(slug=>{const other=articles.find(item=>item.slug===slug);if(!other||slug===article.slug)throw new Error('Invalid related article: '+slug);return other;});
 const main=`<main id="main" class="standalone-page"><article class="reading-article"><header class="page-intro wrap article-intro"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="../../">Home</a><span aria-hidden="true">/</span><a href="../">TV buying guides</a></nav><div class="eyebrow">${escape(article.category)}</div><h1>${escape(article.title)}</h1><p>${escape(article.summary)}</p><div class="article-byline"><span>By <a href="../../about/">QuickTV Pakage</a></span><time datetime="${article.date}">${displayDate(article.date)}</time>${article.modified?`<span>Updated <time datetime="${article.modified}">${displayDate(article.modified)}</time></span>`:''}<span>${minutes} minute read</span></div></header><div class="wrap article-layout"><aside class="article-toc"><strong>In This Guide</strong><nav aria-label="On this page">${article.sections.map(([id,label])=>`<a href="#${id}">${escape(label)}</a>`).join('')}</nav><a class="text-link lime" href="../../tv-packages/">See current prices →</a></aside><div class="article-content">${body}<section class="article-related" aria-label="Related article"><span class="eyebrow">Read Next</span>${related.map(other=>`<h2><a href="../${other.slug}/">${escape(other.title)}</a></h2><p>${escape(other.summary)}</p>`).join('')}</section><div class="article-contact"><h2>Have A Question About Your Setup?</h2><p>Ask us to confirm the package, device and included content before ordering.</p><a class="button" data-chat="Hi QuickTV Pakage, I read your ${escape(article.category.toLowerCase())}. Can you help me check a TV package and my device?">Ask on WhatsApp</a></div></div></div></article></main>`;
 await mkdir(path.join(root,'dist/blog',article.slug),{recursive:true});
 await write(`dist/blog/${article.slug}/index.html`,chatLinks(head({pageTitle:article.metaTitle,pageDescription:article.description,url,prefix,graph,ogType:'article'})+sharedAt(header,prefix)+main+sharedAt(footer,prefix)+'</body></html>\n'));
}
await write('dist/404.html',chatLinks(head({pageTitle:'Page Not Found | QuickTV Pakage',pageDescription:'Find QuickTV Pakage TV packages, setup guides and contact information.',url:origin+'/404.html',prefix:'/',graph:[org,website],robots:'noindex,follow'})+sharedAt(header,'/')+await read('src/pages/not-found.html')+sharedAt(footer,'/')+'</body></html>\n'));
const indexnow = JSON.parse(await read('src/indexnow.json'));
await write(`dist/${indexnow.key}.txt`,indexnow.key);
await write('dist/robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
const videoEntries=videos.map(video=>`  <url><loc>${origin}/guides/${video.slug}/</loc><lastmod>${video.pageModified||video.uploadDate.slice(0,10)}</lastmod><video:video><video:thumbnail_loc>${origin}/assets/videos/${video.slug}.webp</video:thumbnail_loc><video:title>${escape(video.name)}</video:title><video:description>${escape(video.description)}</video:description><video:content_loc>${origin}/assets/videos/${video.slug}.mp4</video:content_loc><video:duration>24</video:duration><video:publication_date>${video.uploadDate}</video:publication_date><video:family_friendly>yes</video:family_friendly></video:video></url>`);
const pageEntries=[...allPages.map(page=>`  <url><loc>${origin}/${page.slug}/</loc>${page.modified?`<lastmod>${page.modified}</lastmod>`:''}</url>`),`  <url><loc>${origin}/blog/</loc><lastmod>${latestArticleDate}</lastmod></url>`,...articles.map(article=>`  <url><loc>${origin}/blog/${article.slug}/</loc><lastmod>${article.modified||article.date}</lastmod></url>`)];
await write('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n  <url><loc>${origin}/</loc></url>\n${pageEntries.join('\n')}\n${videoEntries.join('\n')}\n</urlset>\n`);
console.log(`Built ${order.length} homepage blocks, ${pages.length} navigation pages, ${videos.length} video guide pages, ${articles.length} articles and blog hub, robots.txt and sitemap.xml.`);
