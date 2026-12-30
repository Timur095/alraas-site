"""Mirror of the live static site: every page from the sitemaps plus the assets they reference."""
import re,os,sys,urllib.request,urllib.parse,concurrent.futures as cf,html
B='https://alraas.ae'; OUT=sys.argv[1]
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 site-backup'}),timeout=30).read()
    except Exception as e: print('FAIL',u,e); return None
def save(path,d):
    p=os.path.join(OUT,urllib.parse.unquote(path).lstrip('/')); p=p+'index.html' if path.endswith('/') else p
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(d)
pages=set()
for s in ['/sitemap.xml','/en/sitemap.xml','/ru/sitemap.xml','/robots.txt']:
    d=get(B+s); 
    if d: save(s,d); pages|={x[len(B):] for x in re.findall(r'<loc>([^<]+)</loc>',d.decode()) if x.endswith('/')}
assets=set()
def page(p):
    d=get(B+p)
    if not d: return
    save(p,d); t=html.unescape(d.decode())
    for u in re.findall(r"url\(['\"]?(/[^'\")]+)",t): assets.add(u)
    for u in re.findall(r'(?:href|src|action|content|srcset|poster|data-[\w-]+)=["\']?([^"\'\s>]+)',t):
        u=u.replace(B,''); 
        if u.startswith('/') and not u.startswith('//'):
            u=u.split('#')[0].split('?')[0]; (links if u.endswith('/') else assets).add(u)
links=set(); done=set()
while pages-done:
    todo=pages-done; done|=todo
    list(cf.ThreadPoolExecutor(8).map(page,todo)); pages|=links
def asset(a):
    d=get(B+a)
    if d is None: return
    save(a,d)
    if a.endswith('.css'):
        for u in re.findall(r'url\(["\']?([^"\')]+)',d.decode()):
            if not u.startswith(('data:','http')): 
                q=urllib.parse.urljoin(a,u).split('?')[0].split('#')[0]; x=get(B+q); x and save(q,x)
list(cf.ThreadPoolExecutor(8).map(asset,assets)); print(len(done),'pages',len(assets),'assets')
