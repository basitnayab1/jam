import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../dist');
const pages=['index.html','guides/choose-your-package/index.html','guides/before-you-order/index.html'];
const canonicals=new Set();
for(const page of pages){
  const file=path.join(root,page),html=await readFile(file,'utf8');
  assert.equal([...html.matchAll(/<h1\b/gi)].length,1,`${page}: exactly one H1`);
  assert.equal([...html.matchAll(/<title>/gi)].length,1,`${page}: exactly one title`);
  const canonical=html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert(canonical?.startsWith('https://quicktvpakage.uk/'),`${page}: production canonical`);
  assert(!canonicals.has(canonical),`${page}: unique canonical`);canonicals.add(canonical);
  assert(html.includes('max-image-preview:large'),`${page}: indexable metadata`);
  assert(html.includes('twitter:card')&&html.includes('og:image'),`${page}: social previews`);
  assert(!/QuickView|Firestick Pakages/.test(html),`${page}: no old branding`);
  const data=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]);
  assert(data['@graph'].some(x=>x['@type']==='Organization'),`${page}: organization schema`);
  if(page.startsWith('guides/')){
    const video=data['@graph'].find(x=>x['@type']==='VideoObject');
    assert(video?.contentUrl&&video.thumbnailUrl&&video.uploadDate&&video.duration,`${page}: video metadata`);
    assert(video.transcript.length>200,`${page}: video transcript`);
  }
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
  console.log(`PASS ${page}: headings, metadata, schema, assets and order links`);
}
const home=await readFile(path.join(root,'index.html'),'utf8');
assert.equal([...home.matchAll(/data-block="/g)].length,10,'10 homepage blocks');
const expected=[['4k','16'],['4k','45'],['4k','60'],['8k','80']];
const cards=[...home.matchAll(/<article\b[^>]*data-quality="(4k|8k)"[\s\S]*?<\/article>/g)];
assert.equal(cards.length,4,'all four pricing plans');
cards.forEach((card,i)=>{assert.equal(card[1],expected[i][0]);assert(card[0].includes('£'+expected[i][1]),'correct plan price');});
const sitemap=await readFile(path.join(root,'sitemap.xml'),'utf8');
assert.equal([...sitemap.matchAll(/<loc>/g)].length,3,'homepage and two guides in sitemap');
assert.equal([...sitemap.matchAll(/<video:video>/g)].length,2,'two video sitemap entries');
assert((await readFile(path.join(root,'robots.txt'),'utf8')).includes('Sitemap: https://quicktvpakage.uk/sitemap.xml'),'production sitemap in robots');
console.log('PASS pricing, blocks, sitemap and robots.txt');
