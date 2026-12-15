# Compares AfterImage with the Softimage measurements for the cns3.* and cnspar.* lines of softimage-results4.txt.
# The test scripts (tests4.txt) are replayed command by command: CreatePrim / GetPrim "Null" / Translate / Rotate / Scale / ParentObj / ApplyCns go
# through AfterImage's own command line (run) or primitive maker, constraint settings (c.Parameters("x").Value = v) are set on the constraint, and every
# POS / LPOS / BOTHPOS in the script takes a reading (global or local, 9 numbers) in the same order as the measured line.
# Constraint evaluation is held between commands and done at each reading (Softimage evaluates when values are read); reading LOCAL values
# calls cnsLocalRead25 (the Direction reference rule). Every reading of every stage is compared: positions and scalings within 0.001, angles within 0.001 degrees after wrapping (strict: an equal rotation
# written as the other angle triple is a difference, reported as 'other triple').
import asyncio, re, sys, math
from playwright.async_api import async_playwright
RES='/home/claude/preview-src/golden/softimage-results4.txt'
TESTS='/home/claude/preview-src/golden/tests4.txt'
URL=sys.argv[2] if len(sys.argv)>2 else 'file:///home/claude/afterimage.html'
KIND={'meshsurface':'polymsh','nurbscurve':'crvlist','nurbssurface':'surfmsh'}
JS = r"""(ops)=>{const out=[];let err=[];const ob=n=>objs.find(o=>o.name.toLowerCase()===n.toLowerCase());
 const btn=()=>[...document.querySelectorAll('#right button')].find(x=>x.textContent==='CnsComp');
 for(const op of ops){try{
  if(op[0]==='new'){objs=[];setSel([]);frame=1;const b=btn();if(b&&b.classList.contains('on'))b.click()}
  else if(op[0]==='prim'){prim(op[1],op[2],1)}
  else if(op[0]==='null'){mkNode13('null','null',[0,0,0],[0,0,0],null,cross13(.5))}
  else if(op[0]==='run'){const ap=/^ApplyCns/i.test(op[1]);cnsHold25(!ap);run(op[1])}
  else if(op[0]==='param'){const s=ob('sphere'),c=s&&s.cns&&s.cns[0];if(c){c[op[1]]=op[2]}}
  else if(op[0]==='read'){cnsHold25(false);applyCns();const o=ob(op[1]);if(!o){out.push(null);continue}const x=xf20(o);out.push(op[2]==='l'?x.l:x.g);if(op[2]==='l')cnsLocalRead25(o)}
 }catch(e){err.push(String(e))}}
 cnsHold25(false);return {out,err}}"""
def split_stmts(line):
    parts=[];cur='';q=False
    for i,ch in enumerate(line):
        if ch=='"': q=not q
        if not q and line[i:i+3]==' : ': parts.append(cur); cur=''; continue
        cur+=ch
    parts.append(cur)
    return [p.strip().lstrip(':').strip() for p in parts if p.strip()]
def ops_for(body):
    ops=[]
    for line in body.split('\n'):
        for st in split_stmts(line.strip()):
            m=re.match(r'(?:Set \w+ = )?CreatePrim\s*\(?\s*"(\w+)"\s*,\s*"(\w+)"',st,re.I)
            if m: ops.append(['prim',m[1],KIND[m[2].lower()]]); continue
            if re.match(r'GetPrim\s*\(?\s*"Null"',st,re.I): ops.append(['null']); continue
            if re.match(r'NewScene\b',st,re.I): ops.append(['new']); continue
            if re.match(r'(Translate|Rotate|Scale|ParentObj|ApplyCns)\b',st,re.I): ops.append(['run',st]); continue
            m=re.match(r'(?:c|s\.Kinematics\.Constraints\(0\))\.Parameters\("(\w+)"\)\.Value\s*=\s*(.+)$',st)
            if m:
                v=m[2].strip(); v=True if v=='True' else False if v=='False' else float(v)
                ops.append(['param',m[1],v]); continue
            for f,arg in re.findall(r'\b(BOTHPOS|LPOS|POS)\((s|Dictionary\.GetObject\("(?:\w+)"\))\)',st):
                n='sphere' if arg=='s' else re.search(r'"(\w+)"',arg)[1]
                if f in ('POS','BOTHPOS'): ops.append(['read',n,'g'])
                if f in ('LPOS','BOTHPOS'): ops.append(['read',n,'l'])
    return ops
def parse(r):
    r=re.sub(r'\{[^}]*\}','',r)
    return [(lab or '',name,[float(x) for x in v.strip(',').split(',')[:9]]) for lab,name,v in re.findall(r'(?:(\S+?):)?(\w+)@([-\d.,E]+)',r)]
def ang(a,b): d=(a-b)%360; return min(d,360-d)
def Rm(e):
    a,b,c=[math.radians(x) for x in e]
    ca,sa,cb,sb,cc,sc=math.cos(a),math.sin(a),math.cos(b),math.sin(b),math.cos(c),math.sin(c)
    return [[cc*cb,cc*sb*sa-sc*ca,cc*sb*ca+sc*sa],[sc*cb,sc*sb*sa+cc*ca,sc*sb*ca-cc*sa],[-sb,cb*sa,cb*ca]]
def samerot(a,b):
    A,B=Rm(a),Rm(b); return max(abs(A[i][k]-B[i][k]) for i in range(3) for k in range(3))<2e-5
async def main():
    only=sys.argv[1] if len(sys.argv)>1 else ''
    res={}
    for l in open(RES):
        if '\t' in l:
            n,r=l.rstrip('\n').split('\t',1)
            if n.startswith(('cns3.','cnspar.')): res[n]=r
    src=open(TESTS,newline='').read().replace('\r','')
    bodies={b.split('\n',1)[0].strip():b.split('\n',1)[1] for b in src.split("'=== ")[1:]}
    groups={}; tot=[0,0,0,0,0]
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400); await pg.click('#note')
        for n,r in res.items():
            if only and only not in n: continue
            g='.'.join(n.split('.')[:2]) if n.startswith('cns3.') and not re.match(r'cns3\.\w+\.(obj|drv|both|childofdriver)',n) else ('cns3.parented' if n.startswith('cns3.') else 'cnspar')
            if n.startswith('cns3.Surface.tangent'): g='cns3.Surface.tangent'
            G=groups.setdefault(g,[0,0,0,0])
            if r.startswith('ERROR'): print(f'{n}: SKIP (Softimage refused: {r[:60]})'); continue
            want=parse(r); ops=ops_for(bodies[n])
            got=await pg.evaluate(JS,ops)
            vals=got['out']; diffs=[]; ok=other=0
            if len(vals)!=len(want): diffs.append(f'reading count want {len(want)} got {len(vals)}')
            for k,(lab,name,w) in enumerate(want):
                if k>=len(vals) or vals[k] is None: continue
                gv=vals[k]; d=[ang(gv[i],w[i]) if i in (3,4,5) else abs(gv[i]-w[i]) for i in range(9)]
                if max(d)<=1e-3: ok+=1
                else:
                    pos_ok=max(d[i] for i in (0,1,2,6,7,8))<=1e-3
                    if pos_ok and samerot(gv[3:6],w[3:6]): other+=1; diffs.append(f'{lab}{name}: other triple want {w[3:6]} got {[round(x,4) for x in gv[3:6]]}')
                    else: diffs.append(f'{lab}{name}: want {w} got {[round(x,4) for x in gv]}')
            G[0]+=1; G[2]+=ok; G[3]+=len(want)
            if not diffs: G[1]+=1; print(f'{n}: MATCH ({len(want)} readings)')
            else: print(f'{n}: DIFF {ok}/{len(want)} readings'+(f' ({other} only other triple)' if other else '')+' | '+' | '.join(diffs[:4])+(' ...' if len(diffs)>4 else '')+(f' js errors {got["err"][:2]}' if got['err'] else ''))
        print('page errors:',errs[:5]); await b.close()
    for g,(nl,ml,sr,st) in groups.items(): print(f'GROUP {g}: lines {ml}/{nl}, readings {sr}/{st}')
    print('TOTAL lines',sum(v[1] for v in groups.values()),'/',sum(v[0] for v in groups.values()),' readings',sum(v[2] for v in groups.values()),'/',sum(v[3] for v in groups.values()))
asyncio.run(main())
