#!/usr/bin/env python3
"""sheet67.py [out.png]: contact sheet of all 22 stand-ins, drawn by AfterImage's own Camera view (AI_OUT build)."""
import asyncio, base64, io, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont
from playwright.async_api import async_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/a67/sheet.png'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1900, 'height': 1500}); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
        await pg.goto('file://' + os.environ.get('AI_OUT', '/home/claude/work/a67/afterimage.html')); await pg.wait_for_timeout(400); await pg.click('#note')
        labels = await pg.evaluate("()=>[...Object.keys(E67.DATA.rigs),...Object.keys(E67.DATA.meshes),'Soccer Ball']"); T = []
        for l in labels:
            r = await pg.evaluate("""(l)=>{objs=[];setSel([]);act(l==='Soccer Ball'?'Get > Primitive > Polygon Mesh':'Get > Primitive > Model',l);const n=objs.length,pt=objs.reduce((s,o)=>s+(o.kind==='polymsh'?o.v.length:0),0);
              setSel([]);const v=V.find(q=>/Camera/.test(q.n));V.forEach(q=>q.show&&(q.show.Grid=false));setMode(v,/Body|Mesh|Character|Face|Soccer/.test(l)?'Shaded':'Hidden Line Removal');yaw=/Skeleton|Biped/.test(l)?.35:.75;pitch=.2;E31.frameAll(0)();draw();
              return{n,pt,img:v.c.toDataURL(),w:v.c.width,h:v.c.height}}""", l)
            im = Image.open(io.BytesIO(base64.b64decode(r['img'].split(',')[1]))).convert('RGBA'); bg = Image.new('RGBA', im.size, (120, 124, 128, 255)); bg.alpha_composite(im); T.append((l, r['n'], r['pt'], bg.convert('RGB')))
        await b.close(); print(er[:3])
    W, Hh, C = 460, 400, 5; rows = -(-len(T) // C); S = Image.new('RGB', (W*C, (Hh+34)*rows), (32, 34, 38)); d = ImageDraw.Draw(S); f = ImageFont.load_default(16)
    for i, (l, n, pt, im) in enumerate(T):
        g = im.crop((60, 60, im.width-60, im.height-90)); bx = ImageChops.difference(g, Image.new('RGB', g.size, im.getpixel((im.width//2, 20)))).convert('L').point(lambda q: 255 if q > 6 else 0).getbbox()
        bx = [bx[0]+40, bx[1]+40, bx[2]+80, bx[3]+80]; w, h = bx[2]-bx[0], bx[3]-bx[1]; k = min(W/w, Hh/h); cx, cy = (bx[0]+bx[2])/2, (bx[1]+bx[3])/2; w, h = W/k, Hh/k
        im = im.crop(tuple(round(q) for q in (cx-w/2, cy-h/2, cx+w/2, cy+h/2))).resize((W, Hh), Image.LANCZOS); x0 = y0 = 0; x, y = i % C * W, i // C * (Hh+34)
        S.paste(im.crop((x0, y0, x0+W-4, y0+Hh)), (x+2, y+32)); d.text((x+8, y+8), '%s   %d object%s%s' % (l, n, '' if n == 1 else 's', ', %d pts' % pt if pt else ''), fill=(235, 235, 235), font=f)
    S.save(OUT); print(OUT, S.size)
asyncio.run(main())
