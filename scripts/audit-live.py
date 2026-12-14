"""Audit public sitemap URLs and favicon responses without account credentials."""
import concurrent.futures,datetime,json,re,sys,urllib.request,urllib.error,xml.etree.ElementTree as ET
BASE='https://www.quicktvpakage.uk'
def get(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'QuickTV-SEO-Audit/1.0'}),timeout=35) as response:
  return response.status,response.url,response.headers,response.read()
status,_,_,xml=get(BASE+'/sitemap.xml')
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls=[node.text for node in ET.fromstring(xml).findall('s:url/s:loc',ns)]
def audit(url):
 try:
  status,final,headers,data=get(url);page=data.decode('utf8')
  canonical=re.search(r'rel="canonical" href="([^"]+)"',page)
  title=re.search(r'<title>(.*?)</title>',page)
  desc=re.search(r'name="description" content="([^"]+)"',page)
  schemas=[json.loads(value) for value in re.findall(r'<script type="application/ld\+json">(.*?)</script>',page,re.S)]
  errors=[]
  if status!=200:errors.append('HTTP status')
  if final!=url:errors.append('sitemap URL redirects')
  if not canonical or canonical[1]!=url:errors.append('canonical mismatch')
  if not title or not desc:errors.append('missing metadata')
  if len(re.findall(r'<h1\b',page))!=1:errors.append('H1 count')
  if 'noindex' in page.lower() or 'noindex' in headers.get('X-Robots-Tag','').lower():errors.append('noindex')
  if not schemas:errors.append('missing structured data')
  if 'favicon-64.png' not in page or 'apple-touch-icon' not in page:errors.append('missing favicon links')
  return {'url':url,'status':status,'canonical':canonical[1] if canonical else None,'title':title[1] if title else None,'errors':errors}
 except Exception as error:return {'url':url,'errors':[str(error)]}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:pages=list(pool.map(audit,urls))
assets=[]
for file in ['/robots.txt','/favicon.ico','/assets/favicon-64.png','/assets/apple-touch-icon.png','/assets/icon-192.png','/assets/icon-512.png','/site.webmanifest','/assets/quicktv-share-v2.png']:
 try:
  code,final,headers,data=get(BASE+file);assets.append({'path':file,'status':code,'contentType':headers.get('Content-Type'),'bytes':len(data)})
 except Exception as error:assets.append({'path':file,'error':str(error)})
missing=BASE+'/seo-audit-page-that-does-not-exist/'
try:code,*_=get(missing)
except urllib.error.HTTPError as error:code=error.code
report={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'site':BASE,'sitemapStatus':status,'pageCount':len(urls),'pages':pages,'assets':assets,'missingPageStatus':code,'limitations':['HTTP-only audit; indexing status requires a separate Search Console inspection.','No field Core Web Vitals or ranking measurement.','No search-volume or backlink-tool dataset.']}
if len(sys.argv)>1:
 from pathlib import Path
 Path(sys.argv[1]).write_text(json.dumps(report,indent=2),encoding='utf8')
print(json.dumps({'pageCount':len(pages),'pageErrors':[p for p in pages if p['errors']],'assetErrors':[a for a in assets if a.get('status')!=200],'missingPageStatus':code},indent=2))
if any(p['errors'] for p in pages) or any(a.get('status')!=200 for a in assets) or code!=404:sys.exit(1)
