// Notify participating search engines after deployment. Run with --submit to send.
import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const origin='https://www.quicktvpakage.uk';
const root=new URL('../',import.meta.url);
const {key}=JSON.parse(await readFile(new URL('src/indexnow.json',root),'utf8'));
if(!/^[a-f0-9]{32}$/.test(key))throw new Error('Invalid IndexNow ownership key');
const keyLocation=`${origin}/${key}.txt`;
const keyResponse=await fetch(keyLocation,{signal:AbortSignal.timeout(30000)});
if(!keyResponse.ok||(await keyResponse.text()).trim()!==key)throw new Error('Deploy the matching ownership file before notifying search engines');
const sitemapResponse=await fetch(origin+'/sitemap.xml',{signal:AbortSignal.timeout(30000)});
if(!sitemapResponse.ok)throw new Error('Live sitemap is unavailable');
const xml=await sitemapResponse.text();
const urlList=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
if(!urlList.length||urlList.some(url=>new URL(url).origin!==origin))throw new Error('Sitemap contains invalid URLs');
if(!process.argv.includes('--submit')){
 console.log(JSON.stringify({mode:'preview',host:new URL(origin).hostname,urlCount:urlList.length,urls:urlList},null,2));
}else{
 const response=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(origin).hostname,key,keyLocation,urlList}),signal:AbortSignal.timeout(30000)});
 const body=await response.text();
 const accepted=[200,202].includes(response.status);
 const report={submittedAt:new Date().toISOString(),endpoint:'https://api.indexnow.org/indexnow',host:new URL(origin).hostname,httpStatus:response.status,accepted,validationPending:response.status===202,urlCount:urlList.length,urls:urlList,notes:'Receipt is not proof of crawling or indexing.',...(body?{response:body}:{})};
 await writeFile(fileURLToPath(new URL(`../indexnow-submission-${report.submittedAt.slice(0,10)}.json`,root)),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report,null,2));
 if(!accepted)process.exitCode=1;
}
