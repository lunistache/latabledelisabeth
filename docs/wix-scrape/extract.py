import sys, re, html
sys.stdout.reconfigure(encoding="utf-8")
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.skip=0; s.out=[]; s.imgs=[]
    def handle_starttag(s,t,a):
        if t in('script','style','noscript','svg'): s.skip+=1
        if t in('p','h1','h2','h3','h4','h5','h6','li','br','div','span','a','button') : s.out.append('\n')
        if t in('h1','h2','h3','h4'): s.out.append(f'[{t.upper()}] ')
        if t=='img':
            d=dict(a); s.imgs.append((d.get('alt',''), (d.get('src') or '')[:160]))
    def handle_endtag(s,t):
        if t in('script','style','noscript','svg'): s.skip-=1
    def handle_data(s,d):
        if not s.skip: s.out.append(d)
for f in sys.argv[1:]:
    raw=open(f,encoding='utf-8').read()
    m=re.search(r'<body.*', raw, re.S)
    p=P(); p.feed(m.group(0))
    lines=[re.sub(r'\s+',' ',l).strip() for l in ''.join(p.out).split('\n')]
    out=[]
    for l in lines:
        if l and (not out or out[-1]!=l): out.append(l)
    print('='*20, f)
    print('\n'.join(out))
    print('--- IMAGES')
    seen=set()
    for alt,src in p.imgs:
        k=src.split('/v1/')[0]
        if k in seen: continue
        seen.add(k); print(alt,'|',k)
