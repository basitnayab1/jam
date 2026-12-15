import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../dist');
const navPages=JSON.parse(await readFile(path.resolve(root,'../src/pages.json'),'utf8'));
const supportPages=JSON.parse(await readFile(path.resolve(root,'../src/support-pages.json'),'utf8'));
const articles=JSON.parse(await readFile(path.resolve(root,'../src/articles.json'),'utf8'));
const pages=['blog/index.html',...articles.map(article=>`blog/${article.slug}/index.html`),'index.html',...[...navPages,...supportPages].map(page=>`${page.slug}/index.html`),'guides/choose-your-package/index.html','guides/before-you-order/index.html'];
const canonicals=new Set();
const titles=new Set();
for(const page of pages){
  const file=path.join(root,page),html=await readFile(file,'utf8');
  assert.equal([...html.matchAll(/<h1\b/gi)].length,1,`${page}: exactly one H1`);
  assert.equal([...html.matchAll(/<title>/gi)].length,1,`${page}: exactly one title`);
  for(const anchor of html.matchAll(/<a\b[^>]*>/gi))assert(/\bhref="[^"]+"/.test(anchor[0]),`${page}: every rendered link has a crawlable destination`);
  const pageTitle=html.match(/<title>(.*?)<\/title>/)?.[1];
  assert(!titles.has(pageTitle),`${page}: unique title`);titles.add(pageTitle);
  assert(!/\{\{[\w-]+\}\}/.test(html),`${page}: all block placeholders rendered`);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
  assert.equal(new Set(ids).size,ids.length,`${page}: unique element IDs`);
  const canonical=html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert(canonical?.startsWith('https://www.quicktvpakage.uk/'),`${page}: production canonical`);
  assert(!canonicals.has(canonical),`${page}: unique canonical`);canonicals.add(canonical);
  assert(html.includes('max-image-preview:large'),`${page}: indexable metadata`);
  assert(html.includes('twitter:card')&&html.includes('og:image'),`${page}: social previews`);
  assert(html.includes('https://www.quicktvpakage.uk/assets/quicktv-share-v2.png'),`${page}: logo share preview`);
  assert(!html.includes('\u00c2\u00a3'),`${page}: price text has valid encoding`);
  assert(!/QuickView|Firestick Pakages/.test(html),`${page}: no old branding`);
  const data=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]);
  assert(data['@graph'].some(x=>x['@type']==='Organization'),`${page}: organization schema`);
  if(page.startsWith('guides/')){
    const video=data['@graph'].find(x=>x['@type']==='VideoObject');
    assert(video?.contentUrl&&video.thumbnailUrl&&video.uploadDate&&video.duration,`${page}: video metadata`);
    assert(video.transcript.length>200,`${page}: video transcript`);
    assert(html.indexOf('class="guide-player"')<html.indexOf('class="guide-lead"'),`${page}: primary video precedes the long description`);
    assert(html.includes(`data-watch-video src="${video.contentUrl}"`),`${page}: canonical video source is present in initial HTML`);
    const clipDuration=Number(/^PT(\d+)S$/.exec(video.duration)?.[1]);
    if(clipDuration<30)assert(!video.hasPart,`${page}: short video does not claim Google key-moment eligibility`);
    for(const clip of video.hasPart||[]){
      assert(clip.startOffset>=0&&clip.endOffset>clip.startOffset&&clip.endOffset<=clipDuration,`${page}: chapter stays inside the video`);
      assert.equal(new URL(clip.url).origin+new URL(clip.url).pathname,canonical,`${page}: chapter URL belongs to this watch page`);
      assert(html.includes(`href="?t=${clip.startOffset}"`),`${page}: structured chapter has a visible link`);
    }
    assert(data['@graph'].some(x=>x['@type']==='BreadcrumbList'),`${page}: video guide breadcrumbs`);
  }
  assert(html.includes('assets/favicon-64.png')&&html.includes('apple-touch-icon')&&html.includes('favicon.ico'),`${page}: browser and Apple favicons`);
  if(page.startsWith('blog/')&&page!=='blog/index.html'){
    const article=data['@graph'].find(x=>x['@type']==='BlogPosting');
    assert(article?.headline&&article.author&&article.publisher&&article.datePublished,`${page}: article structured data`);
    assert(article.wordCount>=800,`${page}: complete buying guide`);
    assert(!Number.isNaN(Date.parse(article.datePublished)),`${page}: valid article date`);
  }
  const nav=html.match(/<nav[^>]*id="navigation"[\s\S]*?<\/nav>/)?.[0];
  assert(nav,`${page}: shared main navigation`);
  for(const item of navPages)assert(nav.includes(`${item.slug}/`),`${page}: link to ${item.slug}`);
  const active=page.startsWith('guides/')?'video-guides':page.split('/')[0];
  if(navPages.some(item=>item.slug===active))assert(new RegExp(`href="[^"]*${active}/" aria-current="page"`).test(nav),`${page}: correct active navigation`);
  for(const match of html.matchAll(/(?:src|href|poster)="([^"?#]+)(?:[?#][^"]*)?"/g)){
    const value=match[1];if(/^(https?:|tel:|mailto:|data:)/.test(value))continue;
    let target=path.resolve(path.dirname(file),value);
    assert(target===root||target.startsWith(root+path.sep),`${page}: local path stays in dist`);
    if(value.endsWith('/'))target=path.join(target,'index.html');
    await stat(target).catch(()=>{throw new Error(`${page}: missing file ${value}`);});
  }
  for(const match of html.matchAll(/<a\b[^>]*data-chat="[^"]*"[^>]*>/g)){
    assert(match[0].includes('href="https://wa.me/447754271228?text='),`${page}: WhatsApp works without JS`);
  }
  for(const match of html.matchAll(/href="([^"\s]*)#([^"\s]+)"/g)){
    if(/^(https?:|tel:|mailto:)/.test(match[1]))continue;
    const linkedPath=match[1]?path.resolve(path.dirname(file),match[1],'index.html'):file;
    const linkedHtml=linkedPath===file?html:await readFile(linkedPath,'utf8');
    assert(linkedHtml.includes(`id="${match[2]}"`),`${page}: valid anchor ${match[0]}`);
  }
  console.log(`PASS ${page}: headings, metadata, schema, assets and order links`);
}
const home=await readFile(path.join(root,'index.html'),'utf8');
assert.equal([...home.matchAll(/data-block="/g)].length,12,'12 homepage blocks');
const expected=[['4k','16'],['4k','45'],['4k','60'],['8k','80']];
const cards=[...home.matchAll(/<article\b[^>]*data-quality="(4k|8k)"[\s\S]*?<\/article>/g)];
assert.equal(cards.length,4,'all four pricing plans');
cards.forEach((card,i)=>{assert.equal(card[1],expected[i][0]);assert(card[0].includes('£'+expected[i][1]),'correct plan price');});
const sitemap=await readFile(path.join(root,'sitemap.xml'),'utf8');
assert.equal([...sitemap.matchAll(/<loc>/g)].length,pages.length,'all canonical pages in sitemap');
assert.equal([...sitemap.matchAll(/<video:video>/g)].length,2,'two video sitemap entries');
assert((await readFile(path.join(root,'robots.txt'),'utf8')).includes('Sitemap: https://www.quicktvpakage.uk/sitemap.xml'),'production sitemap in robots');
console.log('PASS pricing, blocks, sitemap and robots.txt');

const movies=JSON.parse(await readFile(path.resolve(root,'../src/movies.json'),'utf8'));
for(const movie of movies){
 for(const asset of new Set([movie.id,movie.wide])){
  const image=await readFile(path.join(root,`assets/movies/${asset}.webp`));
  assert(image.length>1000&&image.toString('ascii',0,4)==='RIFF'&&image.toString('ascii',8,12)==='WEBP',`${movie.title}: valid WebP poster and featured artwork`);
 }
}
console.log('PASS movie posters and dynamic featured artwork');

for(const asset of ['cinema-ring.js','assets/vendor/three.module.js','assets/vendor/THREE-LICENSE.txt'])assert((await stat(path.join(root,asset))).size>100,`ring dependency exists: ${asset}`);
assert(!(await readFile(path.join(root,'cinema.js'),'utf8')).includes('__MOVIES__'),'movie data rendered into cinema controller');
console.log('PASS curved ring module, Three.js and license');

const shareImage=await readFile(path.join(root,'assets/quicktv-share-v2.png'));
assert.equal(shareImage.readUInt32BE(16),1200,'share image width');
assert.equal(shareImage.readUInt32BE(20),630,'share image height');
console.log('PASS logo sharing metadata and 1200 x 630 PNG');

for(const size of [32,64,192,512]){
 const file=size<100?`favicon-${size}.png`:`icon-${size}.png`;
 const data=await readFile(path.join(root,'assets',file));
 assert.equal(data.readUInt32BE(16),size,`favicon ${size} width`);assert.equal(data.readUInt32BE(20),size,`favicon ${size} height`);
}
const touch=await readFile(path.join(root,'assets/apple-touch-icon.png'));assert.equal(touch.readUInt32BE(16),180);
const ico=await readFile(path.join(root,'favicon.ico'));assert.equal(ico.readUInt16LE(2),1,'valid ICO type');
for(const canonical of canonicals)assert(sitemap.includes(`<loc>${canonical}</loc>`),`canonical included in sitemap: ${canonical}`);
console.log('PASS article schema, canonical sitemap coverage and favicon sizes');

// Search and reading links should land on real sections, not just real files.
const pageIds=new Map();
for(const page of pages){
 const html=await readFile(path.join(root,page),'utf8');
 pageIds.set(path.resolve(root,page),new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1])));
}
for(const page of pages){
 const html=await readFile(path.join(root,page),'utf8');
 for(const match of html.matchAll(/href="([^"\s]*#[^"\s]+)"/g)){
  const href=match[1];if(/^(https?:|tel:|mailto:)/.test(href))continue;
  const [file,fragment]=href.split('#');if(!fragment)continue;
  let target=path.resolve(root,path.dirname(page),file||path.basename(page));
  if(file.endsWith('/'))target=path.join(target,'index.html');
  assert(pageIds.get(target)?.has(decodeURIComponent(fragment)),`${page}: working section link ${href}`);
 }
}
for(const family of ['dm-sans','manrope']){
 const data=await readFile(path.join(root,`assets/fonts/${family}-latin-variable.woff2`));
 assert.equal(data.toString('ascii',0,4),'wOF2',`${family}: valid local web font`);
 assert((await readFile(path.join(root,`assets/fonts/${family}-OFL.txt`),'utf8')).includes('SIL OPEN FONT LICENSE'),`${family}: license bundled`);
}
console.log('PASS internal section links and licensed local web fonts');
