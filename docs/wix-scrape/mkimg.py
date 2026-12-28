import sys, json, os
from PIL import Image, ImageOps
src, out, dimsf = sys.argv[1], sys.argv[2], sys.argv[3]
dims=json.load(open(dimsf,encoding='utf-8'))
for f in sorted(os.listdir(src)):
    name=f.rsplit('.',1)[0]
    im=ImageOps.exif_transpose(Image.open(os.path.join(src,f))).convert('RGB')
    w,h=im.size
    sizes=[s for s in (480,960,1600) if s<=w] or [w]
    for s in sizes:
        r=im.resize((s, round(h*s/w)), Image.LANCZOS)
        r.save(os.path.join(out,f'{name}-{s}.webp'),quality=78,method=6)
        r.save(os.path.join(out,f'{name}-{s}.avif'),quality=55)
    dims[name]={'w':w,'h':h,'sizes':sizes}
    print(name,w,h,sizes)
json.dump(dims,open(dimsf,'w',encoding='utf-8'),indent=1)
