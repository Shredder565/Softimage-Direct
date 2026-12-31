# compare49.py [html]: compare47's cases plus the k47.* measurements (golden/softimage-results17.txt, tests golden/tests17.txt from
# a47/next_tests_47.py: pivot rotation with pivot scaling, compensation, TranslatePivot on scaled objects, Rotate modes, neutral pose,
# constraints and IK on objects with pivots). Below: compare47's own header.
# compare47.py [html]: the k45.* Softimage measurements (golden/softimage-results14.txt, tests golden/tests14.txt from next_tests_45.py, the
# dialog in golden/dialogs14.txt) against AfterImage. Each case builds the same scene with AfterImage's own functions (prim, xformObj20 for
# Translate / Rotate / Scale, parent20 for ParentObj, run() for SetValue / SavePivotKey / TranslatePivot / SetMarking / CreateMarkingSet /
# ActivateMarkingSet / SetKeyUsingMarkingSet, setKey for SaveKey with no argument, MS45.keyCh for SaveKey on one parameter) and prints the
# same text the test printed (POS, LPOS, PIV45, MAT45, ANIM45, FCI45, MARK45, MSET45 written the same way in JavaScript). Lines are compared
# token by token: words exactly, numbers within 0.001 (angles also modulo 360). Global rotations are compared as Softimage printed them;
# the rotation matrices in gmat{} are compared too.
# The modal "Create Marking Set" question (k45.ms.replace) is answered Yes by clicking it, as the measurement did, and the dialog's title,
# text and buttons are compared with dialogs14.txt.
import asyncio, re, sys, os
from playwright.async_api import async_playwright
HTML = 'file://' + (sys.argv[1] if len(sys.argv) > 1 else os.environ.get('AI_OUT', '/home/claude/afterimage.html'))
G = '/home/claude/preview-src/golden/'
M = {l.split('\t', 1)[0]: l.split('\t', 1)[1].strip() for l in open(G + 'softimage-results14.txt') if l.startswith('k45.') and '\t' in l}
M.update({l.split('\t', 1)[0]: l.split('\t', 1)[1].strip() for l in open(G + 'softimage-results17.txt') if l.startswith('k47.') and '\t' in l})
DLG = [l.rstrip('\n').split('\t', 1) for l in open(G + 'dialogs14.txt') if l.startswith('k45.')]

INIT = r"""()=>{
const R=x=>{const v=Math.round((+x)*1e4)/1e4;return String(Object.is(v,-0)?0:v)};
window.K47={R,
 POS:o=>{const g=gx20(o);return o.name+'@'+[...g.pos,...eul20(g.M),...g.scl].map(R).join(',')+','},
 LPOS:o=>' local@'+[...o.pos,...o.rot,...o.scl].map(R).join(',')+',',
 PIV:o=>{const P=o.piv45||PV45.DEF(),L=['pivotactive','pivotcompactive'],v={pivotactive:P.active!==false?'True':'False',pivotcompactive:P.comp!==false?'True':'False'};
  ['ppos','prot','pscl','pcpos','pcrot','pcscl'].forEach(k=>[0,1,2].forEach(i=>{const n=k+'xyz'[i];L.push(n);v[n]=R(P[k][i])}));return ' piv{'+L.map(n=>n+'='+v[n]+';').join('')+'}'},
 MAT:o=>{const g=gx20(o),r=[0,1,2].map(i=>[0,1,2].map(j=>g.M[j][i]*g.scl[i]));return ' gmat{'+r.map(x=>x.map(R).join(',')+',0,;').join('')+g.pos.map(R).join(',')+',1,;}'},
 anim:o=>{const out=[],CH=['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz'];if(o.keys&&Object.keys(o.keys).length)CH.forEach(c=>{if(!o.kch||o.kch[c])out.push(c)});
  if(o.pk45)['ppos','prot','pscl','pcpos','pcrot','pcscl'].forEach(k=>{if(o.pk45[k])'xyz'.split('').forEach(a=>out.push(k+a))});return out},
 ANIM:o=>' anim{'+K47.anim(o).map(c=>c+';').join('')+'}',
 FCI:(o,n)=>{const k=n.slice(0,-1),i='xyz'.indexOf(n.slice(-1)),K=o.pk45&&o.pk45[k];if(!K)return ' fc.'+n+'{[For loop not initialized]}';const fs=Object.keys(K).map(Number).sort((a,b)=>a-b);
  return ' fc.'+n+'{interp=1 keys='+fs.length+':'+fs.map(f=>R(f)+'='+R(K[f][i])+';').join('')+'}'},
 MARK:()=>{const m=MS45.MK;if(m&&!m.length)return ' marked{notarray:Empty}';if(typeof MS47!=='undefined'&&MS47.src==='set')return ' marked{MarkingSet;}';return ' marked{'+(m||marked()).map(c=>'kine.local.'+c+';').join('')+'}'},
 MSET:o=>' props{'+(o.ms45?'MarkingSet<customparamset>['+o.ms45.map(c=>o.name+'_'+c+';').join('')+']':'')+'}',
 NEW:()=>{objs=[];setSel([]);MS45.clear();setFrame(1);const d=document.querySelector('#msg36');if(d)d.style.display='none'},
 PR:n=>{prim(n,'polymsh',1);return sel},
 NUL:()=>{const n={kind:'null',name:uniq('null'),v:[],f:[],pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[]};objs.push(n);return n},
 SV:(o,p,v)=>run('SetValue "'+o.name+'.kine.local.'+p+'", '+v),
 ROT:(o,v,ref)=>{xformObj20(o,'rotate',v,false,ref);changed()},TRA:(o,v)=>{xformObj20(o,'translate',v,true,'Par');changed()},
 SCLA:(o,v,ref)=>{xformObj20(o,'scale',v,true,ref);changed()},SCLR:(o,v,ref)=>{xformObj20(o,'scale',v,false,ref);changed()},
 GRP:L=>{setSel(L);xfoGroup40();return sel},
 NEUT:o=>{const N=o.np34||{pos:[0,0,0],rot:[0,0,0],scl:[1,1,1]},L=[];['pos','rot','scl'].forEach(k=>[0,1,2].forEach(i=>L.push('n'+k+'xyz'[i]+'='+R(N[k][i])+';')));return ' neut{'+L.join('')+'}'},
 GPT:(o,x,y,z)=>' pt('+x+','+y+','+z+')='+world(o)([x,y,z]).map(R).join(','),
 B:n=>objs.find(o=>o.name===n),
 DLG:()=>{const b=document.querySelector('#msg36');if(!b||b.style.display==='none')return null;return [b.dataset.title,b.dataset.text,[...b.querySelectorAll('button')].map(x=>x.textContent)]},
 YES:()=>{const b=document.querySelector('#msg36');const y=b&&[...b.querySelectorAll('button')].find(x=>x.textContent==='Yes');if(y)y.click()}}}"""

H = "const K=K47;K.NEW();let s='';"
CUBE = H + "const obj=K.PR('Cube');"
TWO = H + "const obj=K.PR('Cube'),obj2=K.PR('Sphere');K.TRA(obj,[2,0,0]);K.TRA(obj2,[-2,1,4]);K.SCLA(obj2,[.5,.5,.5],'Par');"
MS = H + "const obj=K.PR('Cube'),obj2=K.PR('Sphere'),obj3=K.PR('Cone');parent20(obj2,obj);"
P44 = "K.SV(obj,'pposx',4);K.SV(obj,'pposy',-4);"
C = {
 'k45.piv.setpos': CUBE + P44 + "s+=' '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);",
 'k45.piv.setpos.rotated': CUBE + "K.ROT(obj,[0,0,-90],'Local');s+=' before '+K.POS(obj);" + P44 + "s+=' after '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);",
 'k45.piv.rotate': CUBE + P44 + "K.ROT(obj,[0,0,-90],'Local');s+=' local '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);K.ROT(obj,[0,0,-90],'Global');s+=' global '+K.POS(obj)+K.LPOS(obj);",
 'k45.piv.roll': CUBE + P44 + "K.ROT(obj,[0,0,-90],'Local');s+=' roll1 '+K.POS(obj)+K.PIV(obj);K.SV(obj,'pposy',4);s+=' moved '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);K.ROT(obj,[0,0,-90],'Local');s+=' roll2 '+K.POS(obj)+K.LPOS(obj);",
 'k45.piv.scale': CUBE + "K.SV(obj,'pposx',4);K.SCLR(obj,[2,2,2],'Local');s+=' '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);",
 'k45.piv.nocomp': CUBE + "run('SetValue \"cube.kine.local.pivotcompactive\", False');K.ROT(obj,[0,0,-90],'Local');" + P44 + "s+=' '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);",
 'k45.piv.prot.nonuniform': CUBE + "K.SCLA(obj,[2,1,1],'Local');K.SV(obj,'proty',45);s+=' '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj)+K.MAT(obj);",
 'k45.piv.prot.rotate': CUBE + "K.SV(obj,'protz',45);K.SV(obj,'pposx',4);K.ROT(obj,[0,30,0],'Local');s+=' '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj)+K.MAT(obj);",
 'k45.piv.pscl': CUBE + "K.SV(obj,'psclx',2);K.SV(obj,'pposx',4);K.ROT(obj,[0,0,30],'Local');s+=' '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj)+K.MAT(obj);",
 'k45.piv.active.off': CUBE + P44 + "K.ROT(obj,[0,0,-90],'Local');s+=' on '+K.POS(obj)+K.LPOS(obj);run('SetValue \"cube.kine.local.pivotactive\", False');s+=' off '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);",
 'k45.piv.translatepivot': CUBE + "K.TRA(obj,[1,0,0]);xformObj20(obj,'rotate',[0,0,90],true,'Par');run('TranslatePivot \"cube\", 3, 2, 1');s+=' '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);",
 'k45.piv.child': CUBE + "const obj2=K.PR('Sphere');parent20(obj2,obj);K.TRA(obj2,[6,0,0]);K.SV(obj,'pposx',4);K.ROT(obj,[0,90,0],'Local');s+=' '+K.POS(obj)+' '+K.POS(obj2)+K.LPOS(obj2);",
}
for nm, ty, prm in (("pos", "siTrn", "pposx"), ("rot", "siRot", "protx"), ("scl", "siScl", "psclx"), ("srt", "siSRT", "pposx")):
    C['k45.pkey.' + nm] = CUBE + "K.SV(obj,'pposx',1);K.SV(obj,'protx',10);K.SV(obj,'psclx',2);run('SavePivotKey \"cube\", %s, 3');s+=K.ANIM(obj)+K.FCI(obj,'%s')+K.FCI(obj,'pc%s');" % (ty, prm, prm[1:])
C['k45.pkey.noargs'] = CUBE + "setSel([obj]);K.SV(obj,'pposx',1);run('SavePivotKey');s+=K.ANIM(obj)+K.FCI(obj,'pposx');"
C['k45.pkey.play'] = CUBE + P44 + ("setFrame(1);run('SavePivotKey \"cube\", siTrn, 1');MS45.keyCh(obj,['rotz'],1);setFrame(10);K.ROT(obj,[0,0,-90],'Local');MS45.keyCh(obj,['rotz'],10);"
    "K.SV(obj,'pposy',4);run('SavePivotKey \"cube\", siTrn, 10');s+=' f10 '+K.POS(obj)+K.PIV(obj);setFrame(5);s+=' f5 '+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);"
    "setFrame(1);s+=' f1 '+K.POS(obj)+K.PIV(obj)+K.FCI(obj,'pposy')+K.FCI(obj,'pcposx');")
C['k45.xfo.pivot'] = TWO + "const grp=K.GRP([obj,obj2]);s+=' '+K.POS(grp)+K.PIV(grp);"
C['k45.xfo.pivot.child'] = H + "const obj=K.PR('Cube'),obj2=K.PR('Sphere');parent20(obj2,obj);K.TRA(obj2,[20,0,0]);const grp=K.GRP([obj]);s+=' '+K.POS(grp)+K.PIV(grp);"
C['k45.xfo.pivot.nulls'] = H + "const obj=K.NUL(),obj2=K.NUL();K.TRA(obj,[2,0,0]);K.TRA(obj2,[-4,6,2]);const grp=K.GRP([obj,obj2]);s+=' '+K.POS(grp)+K.PIV(grp);"
C['k45.xfo.pivot.rotatedparent'] = H + ("const obj3=K.NUL();xformObj20(obj3,'rotate',[0,90,0],true,'Par');K.TRA(obj3,[0,0,5]);const obj=K.PR('Cube');parent20(obj,obj3);K.TRA(obj,[3,0,0]);"
    "const grp=K.GRP([obj]);s+=' '+K.POS(grp)+K.LPOS(grp)+K.PIV(grp);")
RM = "run('SetMarking \"kine.local.rotx,kine.local.roty,kine.local.rotz\"');"
C['k45.ms.create'] = MS + "setSel([obj]);" + RM + "run('CreateMarkingSet \"cube\"');s+=K.MARK()+K.MSET(obj)+K.MSET(obj2);"
C['k45.ms.replace'] = MS + ("setSel([obj]);" + RM + "run('CreateMarkingSet \"cube\"');run('SetMarking \"kine.local.posx\"');run('CreateMarkingSet \"cube\"');const d=K.DLG();K.YES();"
    "s+=' reset '+K.MSET(obj);run('SetMarking \"kine.local.sclx\"');run('CreateMarkingSet \"cube\", False');const d2=K.DLG();s+=' append '+K.MSET(obj);s={s,d,d2};")
C['k45.ms.activate'] = MS + "setSel([obj]);" + RM + "run('CreateMarkingSet \"cube\"');run('SetMarking \"kine.local.posx,kine.local.posy\"');s+=' before'+K.MARK();run('ActivateMarkingSet \"cube\"');s+=' after'+K.MARK()+' sel='+sels.map(o=>o.name).join(',');"
C['k45.ms.activate.none'] = MS + "setSel([obj2]);run('SetMarking \"kine.local.posx,kine.local.posy\"');run('ActivateMarkingSet \"sphere\"');s+=' after'+K.MARK();"
for nm, br in (("branch", "True"), ("nobranch", "False")):
    C['k45.ms.key.' + nm] = MS + ("setSel([obj]);run('SetMarking \"kine.local.posx,kine.local.posy,kine.local.posz\"');run('CreateMarkingSet \"cube\"');setSel([obj2]);" + RM + "run('CreateMarkingSet \"sphere\"');"
        "setSel([obj3]);run('SetMarking \"kine.local.sclx\"');run('CreateMarkingSet \"cone\"');setFrame(4);run('SetKeyUsingMarkingSet \"cube\", %s');s+=' cube'+K.ANIM(obj)+' sphere'+K.ANIM(obj2)+' cone'+K.ANIM(obj3)+K.MARK();" % br)
C['k45.ms.savekey'] = MS + "setSel([obj]);" + RM + "run('CreateMarkingSet \"cube\"');run('SetMarking \"kine.local.posx\"');run('ActivateMarkingSet \"cube\"');setKey(1);s+=K.ANIM(obj);"

F47 = "+K.POS(obj)+K.LPOS(obj)+K.PIV(obj)+K.MAT(obj)+K.GPT(obj,4,4,4);"
C['k47.rotscl.z'] = CUBE + "K.SV(obj,'protz',45);K.SV(obj,'psclx',2);K.SV(obj,'pposx',4);s+=' set'+K.POS(obj);K.ROT(obj,[0,0,30],'Local');s+=' turned'" + F47
C['k47.rotscl.z.pos'] = CUBE + "K.SV(obj,'protz',45);K.SV(obj,'psclx',2);K.SV(obj,'pposx',4);K.SV(obj,'pposy',2);K.ROT(obj,[0,0,30],'Local');s+=''" + F47
C['k47.rotscl.y'] = CUBE + "K.SV(obj,'proty',45);K.SV(obj,'psclx',2);K.SV(obj,'pposx',4);K.SV(obj,'pposz',1);K.ROT(obj,[0,30,0],'Local');s+=''" + F47
C['k47.rotscl.scaled'] = CUBE + "K.SCLA(obj,[2,1,1],'Local');K.SV(obj,'protz',45);K.SV(obj,'pscly',3);K.SV(obj,'pposx',4);K.ROT(obj,[0,0,30],'Local');s+=''" + F47
C['k47.comp.pscl'] = CUBE + "K.ROT(obj,[0,0,-90],'Local');K.SV(obj,'pposx',4);K.SV(obj,'psclx',2);s+=''" + F47
C['k47.comp.prot'] = CUBE + "K.ROT(obj,[0,0,-90],'Local');K.SV(obj,'pposx',4);K.SV(obj,'protz',45);s+=''" + F47
C['k47.comp.prot.scaled'] = CUBE + "K.SCLA(obj,[2,1,1],'Local');K.ROT(obj,[0,0,-90],'Local');K.SV(obj,'protz',45);s+=''" + F47
TPR = "+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);"
C['k47.tp.scaled'] = CUBE + "K.TRA(obj,[1,0,0]);K.SCLA(obj,[2,1,1],'Par');xformObj20(obj,'rotate',[0,0,90],true,'Par');run('TranslatePivot \"cube\", 3, 2, 1');s+=''" + TPR
C['k47.tp.uniform'] = CUBE + "K.TRA(obj,[1,0,0]);K.SCLA(obj,[2,2,2],'Par');run('TranslatePivot \"cube\", 3, 2, 1');s+=''" + TPR
C['k47.tp.parentscaled'] = CUBE + "const obj2=K.NUL();K.SCLA(obj2,[2,3,1],'Par');parent20(obj,obj2);xformObj20(obj,'translate',[1,0,0],true,'Global');run('TranslatePivot \"cube\", 3, 2, 1');s+=''" + TPR
PZ = "K.SV(obj,'protz',45);K.SV(obj,'pposx',4);"
C['k47.rot.par'] = CUBE + PZ + "K.ROT(obj,[0,30,0],'Par');s+=''" + F47
C['k47.rot.par.turnedparent'] = CUBE + "const obj2=K.NUL();xformObj20(obj2,'rotate',[0,0,90],true,'Par');parent20(obj,obj2);" + PZ + "K.ROT(obj,[0,30,0],'Par');s+=''" + F47
C['k47.rot.global'] = CUBE + PZ + "K.ROT(obj,[0,30,0],'Global');s+=''" + F47
C['k47.rot.abslocal'] = CUBE + PZ + "xformObj20(obj,'rotate',[0,30,0],true,'Local');changed();s+=''" + F47
NP = "K.SV(obj,'pposx',4);K.SV(obj,'pposy',-4);K.ROT(obj,[0,0,-90],'Local');s+=' before'+K.POS(obj);"
SNP = "E34.setNeutral([obj]);"
C['k47.np.set'] = CUBE + NP + SNP + "s+=' after'+K.POS(obj)+K.LPOS(obj)+K.PIV(obj)+K.NEUT(obj);"
C['k47.np.set.rotate'] = CUBE + NP + SNP + "K.ROT(obj,[0,0,-90],'Local');s+=' turned'+K.POS(obj)+K.LPOS(obj)+K.PIV(obj)+K.NEUT(obj);"
C['k47.np.pivotafter'] = CUBE + ("K.TRA(obj,[3,0,0]);xformObj20(obj,'rotate',[0,0,30],true,'Par');" + SNP + "K.SV(obj,'pposx',4);s+=' pivot'+K.POS(obj)+K.PIV(obj);"
    "K.ROT(obj,[0,0,30],'Local');s+=' turned'+K.POS(obj)+K.LPOS(obj)+K.PIV(obj)+K.NEUT(obj);")
NUL5 = "const obj2=K.NUL();K.TRA(obj2,[5,1,0]);"
CNS = lambda kind: "run('ApplyCns \"%s\", \"cube\", \"'+obj2.name+'\", False');changed();" % kind
C['k47.cns.pos'] = CUBE + NP + NUL5 + CNS('Position') + "s+=' cns'+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);"
C['k47.cns.pos.unturned'] = CUBE + "K.SV(obj,'pposx',4);" + NUL5 + CNS('Position') + "s+=' cns'+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);"
C['k47.cns.ori'] = CUBE + "K.SV(obj,'pposx',4);" + NUL5 + "xformObj20(obj2,'rotate',[0,0,90],true,'Par');" + CNS('Orientation') + "s+=' cns'+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);"
C['k47.cns.pose'] = CUBE + "K.SV(obj,'pposx',4);" + NUL5 + "xformObj20(obj2,'rotate',[0,0,90],true,'Par');" + CNS('Pose') + "s+=' cns'+K.POS(obj)+K.LPOS(obj)+K.PIV(obj);"
CH = H + "run('Create2DSkeleton 0, 0, 0, 4, 0, 0, 0, 0, 1, 0');run('AppendBone \"eff\", 8, 0, 0');changed();const rt=K.B('root'),b0=K.B('bone'),b1=K.B('bone1'),ef=K.B('eff');"
OUT = "+K.POS(rt)+' '+K.POS(b0)+K.LPOS(b0)+' '+K.POS(b1)+' '+K.POS(ef)"
MOVE = "xformObj20(ef,'translate',[4,4,0],true,'Global');changed();"
C['k47.ik.bonepivot'] = CH + "K.SV(b0,'pposx',2);changed();s+=' set'+K.PIV(b0);" + MOVE + "s+=' moved'" + OUT + ";"
C['k47.ik.rootpivot'] = CH + "K.SV(rt,'pposx',2);K.ROT(rt,[0,0,90],'Local');s+=' turned'" + OUT + ";"
C['k47.ik.effpivot'] = CH + "K.SV(ef,'pposx',1);" + MOVE + "s+=' moved'" + OUT + "+K.PIV(ef);"

TOK = re.compile(r'-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?|[A-Za-z_][\w.]*|[^\s\w]')
def toks(x): return TOK.findall(x)
def isnum(x): return re.fullmatch(r'-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?', x) is not None
def same(a, b):
    A, B = toks(a), toks(b)
    if len(A) != len(B): return False, 'token count %d vs %d' % (len(A), len(B))
    for i, (x, y) in enumerate(zip(A, B)):
        if isnum(x) and isnum(y):
            d = abs(float(x) - float(y))
            if d > 1.5e-3 and abs(d - 360) > 1.5e-3: return False, 'at %r: ours %s measured %s' % (' '.join(A[max(0, i - 4):i]), x, y)
        elif x != y: return False, 'at %r: ours %r measured %r' % (' '.join(A[max(0, i - 4):i]), x, y)
    return True, ''

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(); pg = await br.new_page(viewport={'width': 1400, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note'); await pg.evaluate(INIT)
        tot = {}
        for n in sorted(M, key=lambda x: (x[:4], x)):
            m = M[n]
            if n not in C: st, msg = 'NO CASE', m[:100]
            else:
                try: r = await pg.evaluate("(s)=>(0,eval)('{'+s+';s}')", C[n])
                except Exception as e: r = 'ERROR ' + str(e)[:200]
                extra = ''
                if isinstance(r, dict):
                    d = [x for x in DLG if x[0] == n]; want = d[0][1] if d else None
                    got = r['d']; ok_d = got is not None and want is not None and ("DIALOG '%s': %s [%s]" % (got[0], got[1], '/'.join(got[2]))) in want and r['d2'] is None
                    extra = '; dialog ours %s, measured %s, second CreateMarkingSet (Reset False) asks: %s' % (got, want, r['d2'])
                    r = r['s']
                else: ok_d = True
                ok, why = same(r, m); ok = ok and ok_d
                st = 'MATCH' if ok else 'DIFF'; msg = ('ours %s' % r.strip()[:300]) if ok else ('%s | ours %s | measured %s' % (why, r.strip()[:400], m[:400]))
                msg += extra
            tot[st] = tot.get(st, 0) + 1
            print('%-9s %-28s %s' % (st, n, msg))
        print('K45+K47 TOTAL %d measured lines: %s | page errors: %s' % (len(M), ', '.join('%s %d' % kv for kv in sorted(tot.items())), errs[:3]))
        await br.close()
asyncio.run(main())
