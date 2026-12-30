"""Reads the backup of the live site and writes src/content/{en,ru}.json, so that texts and specifications are carried over verbatim."""
import json,sys,os
from bs4 import BeautifulSoup as BS
SRC,OUT=sys.argv[1],sys.argv[2]
CAT=['petroleum','fertilisers','ores','steel','nonferrous','chemicals']
tx=lambda e:' '.join(e.get_text(' ',strip=True).split()) if e else ''
tx1=lambda e:' '.join(e.get_text().split()) if e else ''
for lang,pre in (('en',''),('ru','ru/')):
    def page(p): return BS(open(os.path.join(SRC,pre+p,'index.html'),encoding='utf8').read(),'lxml')
    meta=lambda s:{'title':tx1(s.title),'description':s.find('meta',attrs={'name':'description'})['content']}
    d={'meta':{},'categories':[],'products':{}}
    pr=page('products'); home=page(''); ab=page('about'); co=page('contact')
    for k,s in (('home',home),('products',pr),('about',ab),('contact',co)): d['meta'][k]=meta(s)
    d['productsLead']=tx1(pr.main.section.find_all('p')[-1])
    for c in CAT:
        sec=pr.find(id=c); assert sec,c
        slugs=[]
        for a in sec.find_all('a',href=True):
            s=a['href'].rstrip('/').split('/')[-1]
            if '/products/' in a['href'] and '#' not in a['href'] and s not in slugs: slugs.append(s)
        ps=[tx1(p) for p in sec.find_all('p')]
        d['categories'].append({'id':c,'name':ps[0],'title':tx1(sec.h2),'text':ps[1],'products':slugs})
    rows={a['href'].rstrip('/').split('/')[-1]:(tx1(a.find(class_='index-name')),tx1(a.find(class_='index-grade'))) for a in home.find_all('a',class_='index-row')}
    caps={f['data-preview']:tx1(f.figcaption) for f in home.find_all('figure',class_='preview')}
    for c in d['categories']:
        # one-line summary used on the home page of the live site
        for s in c['products']:
            q=page('products/'+s); m=q.main; prose=m.find(class_='prose'); secs=[]
            for h in prose.find_all('h2'):
                body=[]; n=h.find_next_sibling()
                while n is not None and n.name!='h2':
                    body.append({'t':'ul','items':[tx1(l) for l in n.find_all('li')]} if n.name in('ul','ol') else {'t':'p','text':tx1(n)}); assert n.name in('p','ul','ol'),n.name; n=n.find_next_sibling()
                secs.append({'h':tx1(h),'body':body})
            kv=m.find('dl',class_='kv') or BS('<dl></dl>','lxml').dl; specs=[]
            for t in m.find_all('table',class_='spec'):
                sec=t.find_parent('section'); specs.append({'title':tx1(sec.h2),'head':[tx1(x) for x in t.thead.find_all('th')],'rows':[[tx1(x) for x in r.find_all('td')] for r in t.tbody.find_all('tr')],'note':' '.join(tx1(x) for x in sec.find_all('p',class_='muted'))})
            extra=[tx1(x) for x in m.find_all('p',class_='muted') if not x.find_parent('section').find('table')]; assert not extra,(s,extra)
            d['products'][s]={'category':c['id'],'name':tx1(m.h1),'short':rows[s][0],'grade':rows[s][1],'summary':caps[s],'lead':tx1(m.find(class_='lead')),'sections':secs,'facts':[[tx1(a),tx1(b)] for a,b in zip(kv.find_all('dt'),kv.find_all('dd'))],'specs':specs,'meta':meta(q)}
            assert len(kv.find_all('dt'))==len(kv.find_all('dd'))
    def sect(s,i): return s.main.find_all('section')[i]
    hs=lambda sec:[{'h':tx1(x),'p':tx1(x.find_next('p'))} for x in sec.find_all('h3')]
    for s in home.main.find_all('section'):
        h=tx1(s.h2) if s.h2 else ''; n=len(s.find_all('h3'))
        if n==7: d['advantages']={'title':h,'items':hs(s)}
        elif 'values' in s.get('class',[]) or (n==4 and h in('Наши ценности','Our values')): d['values']={'title':h,'items':hs(s)}
        elif n==4: d['steps']={'title':h,'items':hs(s)}
    d['hero']={'title':tx1(home.main.h1),'lead':tx1(home.main.find(class_='lead'))}
    d['intro']=tx1(home.find(id='entry').h2)
    ha=[s for s in home.main.find_all('section') if s.find('h3') and s.find_all('h3')[-1].find_next('li') and 'Tanzania' in s.text or 'Танзания' in s.text][-1]
    d['aboutTeaser']={'title':tx1(ha.h2),'text':max((tx1(p) for p in ha.find_all('p')),key=len)}
    A=ab.main; pr2=A.find(class_='prose'); blocks=[]
    for h in pr2.find_all('h2'):
        n=h.find_next_sibling(); b=[]
        while n is not None and n.name!='h2':
            b.append({'t':'ul','items':[[tx1(l.strong) if l.strong else '',tx1(l)] for l in n.find_all('li')]} if n.name=='ul' else {'t':'p','text':tx1(n)}); n=n.find_next_sibling()
        blocks.append({'h':tx1(h),'body':b})
    w=A.find(class_='check-list'); pa=[s for s in A.find_all('section') if tx1(s.h2) in('Сотрудничество без границ','Partnership without borders')][0]
    d['about']={'h1':tx1(A.h1),'lead':tx1(A.find(class_='lead')),'blocks':blocks,'what':{'title':tx1(w.find_previous('h2')),'items':[tx1(l) for l in w.find_all('li')]},'partners':{'title':tx1(pa.h2),'text':max((tx1(p) for p in pa.find_all('p')),key=len),'items':[tx1(l) for l in pa.find_all('li')],'links':[a['href'] for a in pa.find_all('a')]}}
    F=co.find('form'); C=co.main; ls=[tx1(p) for p in C.find_all('p')]
    d['contact']={'h1':tx1(C.h1),'lead':ls[0],'office':[x for x in ls if 'JBC4' in x][0],'types':[[o['value'],tx1(o)] for o in F.find(id='type-select').find_all('option')],'map':C.iframe['src'] if C.iframe else '','mapLink':[a['href'] for a in C.find_all('a') if 'maps' in a['href']][0]}
    ft=home.footer; d['footer']={'tag':tx1(ft.find(class_='footer-brand').p)}
    cta=home.main.find_all('section')[-1]; d['cta']={'title':tx1(cta.h2),'text':tx1(cta.p)}
    os.makedirs(OUT,exist_ok=True); json.dump(d,open(f'{OUT}/{lang}.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
    print(lang,len(d['products']),'products',sum(len(p['specs']) for p in d['products'].values()),'tables',[len(d[k]['items']) for k in('advantages','values','steps')])
