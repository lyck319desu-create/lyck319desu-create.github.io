"""検索語 → 出てきたチャンネルの開設日・登録者・本数 → 新しい所だけ直近の動画を取る。
使い方: python3 scan.py <queries.tsv> <outdir>   行: tag<TAB>gl<TAB>検索語"""
import sys,json,re,time,base64,os,random,gzip,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
qf,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True)
SINCE=os.environ.get('SINCE','2025-09-01'); MAXCH=int(os.environ.get('MAXCH','6000'))
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'
h=urllib.request.urlopen(urllib.request.Request('https://www.youtube.com/?hl=en',headers={'User-Agent':UA,'Cookie':'SOCS=CAI'}),timeout=30).read().decode('utf8','ignore')
g=lambda k,d:(re.search(r'"%s":"([^"]+)"'%k,h) or [0,d])[1]
KEY=g('INNERTUBE_API_KEY',''); VER=g('INNERTUBE_CLIENT_VERSION','2.20261201.00.00'); print('ver',VER,bool(KEY))
def post(ep,body,gl='US'):
    body={'context':{'client':{'clientName':'WEB','clientVersion':VER,'hl':'en','gl':gl}},**body}
    for i in range(4):
        try:
            r=urllib.request.Request(f'https://www.youtube.com/youtubei/v1/{ep}?prettyPrint=false',json.dumps(body).encode(),{'Content-Type':'application/json','User-Agent':UA})
            return json.loads(urllib.request.urlopen(r,timeout=30).read())
        except Exception as e:
            err=e; time.sleep(2*(i+1)+random.random())
    print('fail',ep,err); return {}
def walk(o,k):
    if isinstance(o,dict):
        for a,b in o.items():
            if a==k: yield b
            else: yield from walk(b,k)
    elif isinstance(o,list):
        for b in o: yield from walk(b,k)
def txt(o):
    if not o: return ''
    if isinstance(o,str): return o
    return o.get('simpleText') or o.get('content') or ''.join(r.get('text','') for r in o.get('runs',[]))
def num(s):
    m=re.search(r'([\d.,]+)\s*([KMB]?)',s or ''); 
    if not m: return None
    try: return int(float(m[1].replace(',',''))*{'':1,'K':1e3,'M':1e6,'B':1e9}[m[2]])
    except: return None
def secs(s):
    try:
        t=0
        for p in s.split(':'): t=t*60+int(p)
        return t
    except: return None
def vids(d):
    R=[]
    for v in walk(d,'videoRenderer'):
        cid=next(walk(v.get('ownerText') or v.get('longBylineText') or {},'browseId'),None)
        R.append(dict(id=v.get('videoId'),t=txt(v.get('title')),v=num(txt(v.get('viewCountText'))),d=secs(txt(v.get('lengthText'))),age=txt(v.get('publishedTimeText')),c=cid,cn=txt(v.get('ownerText'))))
    for v in walk(d,'lockupViewModel'):
        if 'VIDEO' not in str(v.get('contentType')): continue
        md=(v.get('metadata') or {}).get('lockupMetadataViewModel') or {}
        parts=[txt(p.get('text')) for r in walk(md,'metadataParts') for p in r]
        bd=[b.get('text') for b in walk(v.get('contentImage') or {},'thumbnailBadgeViewModel')]
        dd=next((secs(b) for b in bd if b and ':' in b),None)
        vw=next((p for p in parts if 'view' in p),None); ag=next((p for p in parts if 'ago' in p),None)
        cid=next((x for x in walk(md,'browseId') if x.startswith('UC')),None)
        R.append(dict(id=v.get('contentId'),t=txt(md.get('title')),v=num(vw),d=dd,age=ag,c=cid,cn=None))
    for v in walk(d,'shortsLockupViewModel'):
        o=v.get('overlayMetadata') or {}
        R.append(dict(id=next(walk(v,'videoId'),None),t=txt(o.get('primaryText')),v=num(txt(o.get('secondaryText'))) or num((re.search(r', ([\d.,]+ ?(?:thousand|million|billion|[KMB])?) views?',v.get('accessibilityText') or '') or [0,''])[1].replace(' thousand','K').replace(' million','M').replace(' billion','B')),d=None,age=None,c=None,cn=None,s=1))
    return R
def sp(period,dur):
    f=(bytes([8,period]) if period else b'')+bytes([16,1])+(bytes([24,dur]) if dur else b'')
    return base64.b64encode(bytes([8,3,18,len(f)])+f).decode()
def search(a):
    tag,gl,q,period,dur=a
    d=post('search',{'query':q,'params':sp(period,dur)},gl); R=vids(d)
    tk=[c.get('token') for c in walk(d,'continuationCommand') if c.get('token')]
    if tk and len(R)>=15: R+=vids(post('search',{'continuation':tk[-1]},gl))
    return dict(tag=tag,gl=gl,q=q,p=period,dur=dur,r=R)
jobs=[]; CH=[]; MIN=3000
for l in open(qf):
    p=l.rstrip('\n').split('\t')
    if p[0]=='MIN': MIN=int(p[1]); continue
    if p[0]=='CH': CH.append(p[1]); continue
    if len(p)<3 or l[0]=='#': continue
    for per,dur in (((5,2),(5,3),(4,0),(0,2),(0,3)) if len(p)>3 else ((5,2),(5,3),(4,0))): jobs.append((p[0],p[1],p[2],per,dur))
print('searches',len(jobs))
with ThreadPoolExecutor(8) as ex: S=list(ex.map(search,jobs))
print('rows',sum(len(s['r']) for s in S),'empty',sum(not s['r'] for s in S))
best={}
for s in S:
    for v in s['r']:
        if v['c'] and (v['v'] or 0)>=MIN: best[v['c']]=max(best.get(v['c'],0),v['v'] or 0)
known={}; B=os.path.basename(qf).split('.')[0]
import glob
for f in glob.glob(out+'/about*.json'): known.update(json.load(open(f)))
old=set(known)
ids=([c for c in CH if c not in known]+[c for c in sorted(best,key=lambda c:-best[c]) if c not in known and c not in CH])[:MAXCH]; print('channels',len(best),'new',len(ids))
def about(c):
    d=post('browse',{'browseId':c}); hd=d.get('header') or {}
    for tk in [x.get('token') for x in walk(hd,'continuationCommand') if x.get('token')][:3]:
        a=next(walk(post('browse',{'continuation':tk}),'aboutChannelViewModel'),None)
        if a:
            j=txt(a.get('joinedDateText')).replace('Joined ','')
            try: j=time.strftime('%Y-%m-%d',time.strptime(j,'%b %d, %Y'))
            except: pass
            return c,dict(n=((d.get('metadata') or {}).get('channelMetadataRenderer') or {}).get('title'),h=a.get('canonicalChannelUrl'),sub=num(a.get('subscriberCountText')),vc=num(a.get('videoCountText')),tv=num(a.get('viewCountText')),j=j,co=a.get('country'),desc=(a.get('description') or '')[:300])
    return c,None
with ThreadPoolExecutor(12) as ex:
    for c,a in ex.map(about,ids):
        if a: known[c]=a
print('about',len(known))
json.dump({c:known[c] for c in known if c not in old},open(f'{out}/about_{B}.json','w'),ensure_ascii=False)
new=[c for c in best if c in known and known[c]['j']>=SINCE and (known[c]['sub'] or 0)>=(300 if MIN else 0)]; print('new channels',len(new))
new+=[c for c in CH if c not in new]
def tabs(c):
    r={}
    for t,p in (('videos','EgZ2aWRlb3PyBgQKAjoA'),('shorts','EgZzaG9ydHPyBgUKA5oBAA==')):
        r[t]=[{k:v[k] for k in ('id','t','v','d','age')} for v in vids(post('browse',{'browseId':c,'params':p}))][:30]
    return c,r
with ThreadPoolExecutor(10) as ex: T=dict(ex.map(tabs,new))
def feed(c):  # 正確な公開日時と再生数（直近15本）と、いまの登録者
    try: x=urllib.request.urlopen(urllib.request.Request('https://www.youtube.com/feeds/videos.xml?channel_id='+c,headers={'User-Agent':UA}),timeout=30).read().decode()
    except Exception as e: return c,str(e)
    return c,[dict(id=i,p=p,t=t,v=int(v)) for i,t,p,v in re.findall(r'<entry>.*?<yt:videoId>(.*?)</yt:videoId>.*?<title>(.*?)</title>.*?<published>(.*?)</published>.*?views="(\d+)"',x,re.S)]
with ThreadPoolExecutor(6) as ex: F=dict(ex.map(feed,CH))
A=dict(x for x in ThreadPoolExecutor(8).map(about,CH))
json.dump(dict(date=time.strftime('%Y-%m-%d %H:%MZ',time.gmtime()),search=S,tabs=T,feed=F,ch=A),gzip.open(out+'/run_%s.json.gz'%os.path.basename(qf).split('.')[0],'wt'),ensure_ascii=False)
