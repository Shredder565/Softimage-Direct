#!/usr/bin/env python3
"""compare70: batches 30 to 34 (golden/results30-34.txt; tests cmp70/next_tests_7x.py) against AfterImage. Same harness and tolerances as cmp69/compare69.py.
Usage: compare70.py [regex] [-v]"""
import os
H=os.path.dirname(os.path.abspath(__file__)); S=open(H+'/../cmp69/compare69.py').read()
HEAD=S[:S.index('# expressions\n')].replace("('results28.txt','results29.txt')","('results30.txt','results31.txt','results32.txt','results33.txt','results34.txt')"); TAIL=S[S.index('async def main():'):].replace('compare69','compare70')
exec(HEAD)
srt=lambda v,k=0:num(re.findall(r'srt71\[([^\]]*)\]',v)[k])
JS+='''const srt=q=>[...q.pos,...q.rot,...q.scl];const PRW='"grid.polymsh.cls.EnvelopWeightCls.Envelope_Weights"';
const pdef=(q,n)=>{const s=A70.findSet(q,n);return s?s.params.map(p=>[p.s,p.n,p.type,p.type==='siString'?0:+A70.get(p),p.min,p.max,p.smin,p.smax]):[]};
const wAll=q=>envL(q);'''
def vec(m,r,e=1.05e-3): return len(m)==len(r) and all(near(a,b,e) for a,b in zip(m,r)),(m,[round(x,4) for x in r])
# left-out values
P0='cube();const c=o();c.pos=[1,2,3];c.rot=[10,20,30];c.scl=[2,3,4];dirty(c);'
VV={'translate':('5','6','7'),'rotate':('40','50','60'),'scale':('1.5','2.5','0.5')}
for n in [k for k in M if k.startswith('a71.omit.') and k!='a71.omit.xonly']:
    _,_,w,mode,ref,i=n.split('.'); i=int(i); a=[VV[w][j] if (j==i if i<3 else j<2) else '' for j in range(3)]
    case(n,P0+'run(\'%s "cube", %s, %s, %s, si%s, si%s, siObj, siXYZ\');return{s:srt(o())}'%(w.capitalize(),*a,mode.capitalize(),ref.capitalize()),lambda v,r:vec(srt(v),r['s'],2e-3))
case('a71.omit.xonly',P0+'const R=[],x=t=>{run(t);R.push(srt(o()))};x(\'Translate "cube", 5, , , siAbsolute, siParent, siObj, siX\');x(\'Translate "cube", , 9, , siAbsolute, siParent, siObj, siY\');x(\'Rotate "cube", , , 9, siAbsolute, siParent, siObj, siZ\');x(\'Scale "cube", , 9, , siAbsolute, siParent, siObj, siY\');return{R}',lambda v,r:both(*[vec(srt(v,k),r['R'][k]) for k in range(4)]))
# custom parameters
TC={5:'siDouble',4:'siFloat',3:'siInt4',17:'siUByte',11:'siBool',8:'siString'}
def pd(v,k=0):
    s=re.findall(r'pdef69\[(.*?;|)\](?= |$|cube@)',v)[k]; out=[]
    for q in [x for x in s.split(';') if x]:
        f=q.split('|'); g=lambda t:[float(x) for x in t.split('..')]; out.append([f[0],f[1],TC.get(int(f[2]),f[2]),float(f[3])]+g(f[4])+g(f[5]))
    return out
def cpd(m,r):
    bad=[(a,b) for a,b in zip(m,r) if a[0]!=b[0] or a[2]!=b[2] or any(not(near(x,y) or abs(x)>1e300 and abs(y)>1e300) for x,y in zip(a[3:],b[3:]))]; return len(m)==len(r) and not bad,(bad[:2],len(m),len(r))
MS='cube();run(\'AddProp "Custom_parameter_list", "cube", , "MySet"\');const R=[],G=()=>R.push(pdef(o(),"MySet")),x=t=>run(t);'
A2='x(\'SIAddCustomParameter "cube.MySet", "a", siDouble, 0.5, 0, 1\');'; 
npd=lambda v:len(re.findall(r'pdef69\[',v))
cp=lambda v,r:both(*[cpd(pd(v,k),r['R'][k]) for k in range(npd(v))])
case('a71.cust.dup',MS+A2+'x(\'SIAddCustomParameter "cube.MySet", "a", siDouble, 0.25, 0, 1\');G();x(\'SIAddCustomParameter "cube.MySet", "a b", siDouble, 0.5, 0, 1\');G();x(\'SIAddCustomParameter "cube.MySet", "1x", siDouble, 0.5, 0, 1\');G();return{R}',cp)
case('a71.cust.types',MS+'x(\'SIAddCustomParameter "cube.MySet", "i", siInt4, 3.7, 0, 10\');x(\'SIAddCustomParameter "cube.MySet", "out", siDouble, 50, 0, 10\');x(\'SIAddCustomParameter "cube.MySet", "swap", siDouble, 5, 10, 0\');x(\'SIAddCustomParameter "cube.MySet", "f", siFloat, 0.1, 0, 1\');x(\'SIAddCustomParameter "cube.MySet", "u", siUByte, 7\');G();x(\'SetValue "cube.MySet.i", 4.6\');const a=run(\'GetValue "cube.MySet.i"\');x(\'SetValue "cube.MySet.i", -1\');return{R,a,b:run(\'GetValue "cube.MySet.i"\')}',lambda v,r:both(cp(v,r),([float(q) for q in re.findall(r' i=(\S+)',v)]==[r['a'],r['b']],(r['a'],r['b']))))
case('a71.cust.setname','cube();const R=[],x=t=>{run(t);R.push(A70.sets(o()).map(s=>s.name))};x(\'AddProp "Custom_parameter_list", "cube"\');x(\'AddProp "Custom_parameter_list", "cube"\');x(\'AddProp "Custom_parameter_list", "cube", , "My Set"\');return{R}',lambda v,r:([re.findall(r'(\w+)/customparamset',q) for q in re.findall(r'props69\[([^\]]*)\]',v)]==r['R'],r['R']))
case('a71.cust.delete',MS+A2+'x(\'SIAddCustomParameter "cube.MySet", "b", siDouble, 0.5, 0, 1\');x(\'SIAddCustomParameter "cube.MySet", "c", siDouble, 0.5, 0, 1\');x(\'DeleteObj "cube.MySet.b"\');G();x(\'DeleteObj "cube.MySet"\');return{R,n:A70.sets(o()).length}',lambda v,r:both(cp(v,r),(r['n']==0,r['n'])))
case('a71.cust.proxynames','cube();sphere();'+MS.replace('cube();','',1)+'x(\'AddProxyParam "cube.MySet", "cube.kine.local.posx"\');x(\'AddProxyParam "cube.MySet", "cube.kine.local.posx"\');x(\'AddProxyParam "cube.MySet", "sphere.kine.local.posx"\');x(\'AddProxyParam "cube.MySet", "cube.kine.local.pos"\');G();x(\'SetValue "cube.MySet.cube_posx", 5\');const p=o().pos.slice();x(\'DeleteObj "cube.MySet.cube_posx"\');G();return{R,p}',lambda v,r:both(cp(v,r),vec(num(re.search(r'cube@([^ ]*)',v)[1])[:3],r['p'])))
case('a71.cust.expr',MS+A2+'x(\'SetExpr "cube.kine.local.posy", "cube.MySet.a * 10"\');const k=keyL("posy"),y=o().pos[1];x(\'SetValue "cube.MySet.a", 0.8\');return{k,y,z:o().pos[1]}',lambda v,r:both(ckey(key(v,'cube.kine.local.posy'),r['k']),(near(r['y'],5) and near(r['z'],float(re.search(r' y=(\S+)',v)[1])),(r['y'],r['z']))))
AB=MS+A2+'x(\'SIAddCustomParameter "cube.MySet", "b", siDouble, 0.5, 0, 1\');'
case('a72.cust.remove',AB+'x(\'RemoveCustomParam "cube.MySet.a"\');G();return{R}',cp); case('a72.cust.edit',AB+'x(\'EditParameterDefinition "cube.MySet.a", "aa", siDouble, -5, 5, -2, 2, "Fancy A", "desc", siAnimatable\');G();x(\'EditParameterDefinition "cube.MySet.b", "b", siInt4, 0, 1, 0, 1, "", "", siAnimatable\');G();return{R}',cp)
case('a72.cust.proxyremove',AB+'x(\'AddProxyParam "cube.MySet", "cube.kine.local.posx"\');x(\'RemoveCustomParam "cube.MySet.cube_posx"\');G();return{R}',cp)
# envelopes
gr='prim("Grid","polymsh",1);'; g='by("grid")'
N2=gr+'nul(-3,0,0);nul(3,0,0);run(\'ApplyFlexEnv "grid;null,null1", False, 2\');'
N3=gr+'nul(-3,0,0);nul(3,0,0);nul(0,0,3);run(\'ApplyFlexEnv "grid;null,null1,null2", False, 2\');'
SMO=lambda p:'run(\'SISmoothEnvWght \'+PRW+\', "grid.pnt[%s]"\');'%p
W=lambda k=0:(lambda v,r:cmat(env(v,k)['w'],r['e']['w']))
ret='return{e:envL(%s)}'%g
case('a72.smooth.pts',N2+SMO('0,40')+ret,W())
for n,p in {'a':'0,4,10,13,20,33,44,60,72','b':'0-80','c':'0','d':'10','e':'1'}.items(): case('a73.smooth.'+n,N3+SMO(p)+ret,W())
case('a73.smooth.sphere',(N3+SMO('0,1,2,3,10,15')).replace('Grid','Sphere').replace('grid','sphere').replace("'+PRW+'",'"sphere.polymsh"')+'return{e:envL(by("sphere"))}',W())
rs=lambda x,z,m:'const G=by("grid"),m=%d;G.v=[];for(let i=0;i<=m;i++)for(let j=0;j<=m;j++)G.v.push([-%g+i*%g/m,0,-%g+j*%g/m]);G.f=[];for(let i=0;i<m;i++)for(let j=0;j<m;j++)G.f.push([i*(m+1)+j,i*(m+1)+j+1,(i+1)*(m+1)+j+1,(i+1)*(m+1)+j]);G.rest=G.v.map(p=>p.slice());dirty(G);'%(m,x/2,x,z/2,z)
for n,s in {'len16':rs(16,16,8),'len4':rs(4,4,8),'u16':rs(16,8,8),'div4':rs(8,8,4),'scl2':'by("grid").scl=[2,2,2];dirty(by("grid"));'}.items(): case('a74.smooth.'+n,N3.replace(gr,gr+s)+'const b=envL(%s);'%g+SMO('0,1,6,10,12,20')+'return{b,e:envL(%s)}'%g,lambda v,r:both(cmat(env(v,0)['w'],r['b']['w']),cmat(env(v,1)['w'],r['e']['w'])))
for m in(0,1,2): case('a72.modify.m%d'%m,N3+'run(\'SIModifyFlexEnvWght \'+PRW+\', "null", "grid.pnt[0,40,80]", %d, 30, True\');const b=envL(%s);run(\'SIModifyFlexEnvWght \'+PRW+\', "null", "grid.pnt[0,40,80]", %d, 20, False\');return{b,e:envL(%s)}'%(m,g,m,g),lambda v,r:both(cmat(env(v,0)['w'],r['b']['w']),cmat(env(v,1)['w'],r['e']['w'])))
case('a73.la.env',N3+'run(\'LocalAssignFlexEnv "grid.pnt[0-40]", "grid;null,null1", 2\');'+ret,W()); case('a73.la.reset',N3+'run(\'ResetFlexEnvPtsAssignment "grid.pnt[0-9]"\');'+ret,W())
case('a73.refposes.w',N2+'by("null1").pos=[3,5,0];run(\'SetEnvelopeRefPoses "null1"\');return{e:envL(%s),p:ev(%s)}'%(g,g),lambda v,r:both(W()(v,r),cmat(pts(v),r['p'])))
case('a72.refposes',N2+'const n=by("null1"),R=[],q=()=>R.push(ev(%s));n.pos=[3,5,0];q();run(\'SetEnvelopeRefPoses "grid"\');q();run(\'SetEnvelopeRefPoses "null1"\');q();n.pos=[0,0,0];q();run(\'ResetActor "grid"\');return{R,n:n.pos}'%g,lambda v,r:both(*[cmat(pts(v,k),r['R'][k]) for k in range(4)],(r['n']==[3,5,0],r['n'])))
case('a72.resetparam',N2+'const n=by("null1");n.pos=[3,5,0];n.rot=[10,20,30];n.scl=[2,2,2];run(\'ResetActor "grid"\');return{s:srt(n)}',lambda v,r:vec(num(re.search(r'null1@([^ ]*)',v)[1]),r['s']))
case('a72.lockpts',N3+'const R=[],q=()=>R.push(envL(%s).w);run(\'LockEnvelopePointWeights \'+PRW+\', "grid.pnt[0]", True\');run(\'SIModifyFlexEnvWght \'+PRW+\', "null", "grid.pnt[0,1]", 0, 30, True\');q();run(\'LockEnvelopePointWeights \'+PRW+\', "grid.pnt[0]", False\');run(\'SIModifyFlexEnvWght \'+PRW+\', "null", "grid.pnt[0,1]", 0, 30, True\');q();return{R}'%g,lambda v,r:both(cmat(env(v,0)['w'],r['R'][0]),cmat(env(v,2)['w'],r['R'][1])))
case('a71.env.select',N2+'run(\'SelectDeformersFromEnvelope "grid"\');return{s:sels.map(q=>q.name).join(",")}',lambda v,r:(re.search(r'sel=(\S+)',v)[1]==r['s'],r['s']))
for n,(a,b,z) in {'names_off':('Larm','Rarm','-2'),'nonames_sym':('foo','bar','1'),'nonames_off':('foo','bar','-2'),'under':('L_arm','R_arm','-2'),'suffix':('arm_L','arm_R','-2'),'left':('LeftArm','RightArm','-2')}.items():
    case('a75.mir.'+n,gr+'nul(3,0,1);sel.name="%s";nul(-3,0,%s);sel.name="%s";nul(0,0,1);sel.name="spine";run(\'ApplyFlexEnv "grid;%s,%s,spine", False, 2\');run(\'CreateSymmetryMappingTemplate "grid", True, 0, True\');run(\'SymEnvWeight \'+PRW+\', "grid.pnt[8,17,26]"\');'%(a,z,b,a,b)+ret,W(1))
# tags, constraints across models, trajectory, shapes
case('a72.tag','cube();run(\'TagObject "cube", "CenterOfGravity"\');run(\'TagObject "cube", "LeftFoot"\');return{s:A70.sets(o()).map(s=>s.name)}',lambda v,r:(re.findall(r'(\w+)/customparamset',re.findall(r'props69\[([^\]]*)\]',v)[1])==r['s'],r['s']))
case('a72.displayinfo','cube();MS45.MK=["posx","posy","posz"];cmd("Animate > Create > Parameter","New DisplayInfo from Marked Parameters")();MS45.MK=null;return{s:A70.sets(o()).map(s=>s.name)}',lambda v,r:(re.findall(r'(\w+)/customparamset',v)==r['s'],r['s']))
for i,p in enumerate(('','(by("sphere").cns[0]).startframe=10;','by("arc").scl=[2,1,1];dirty(by("arc"));')): case('a71.traj%d'%i,'sphere();cmd("Get > Primitive > Curve","Arc")();setSel([by("sphere"),by("arc")]);cmd("Animate > Create > Path","Set Trajectory")();%sconst F=[1,2,5,8,15,30,60,100];const at2=c=>{const r={};F.forEach(f=>{frame=f;applyAnim();applyCns();r[f]=by("sphere").pos[c]});frame=1;return r};return{x:at2(0),y:at2(1)}'%p,lambda v,r:both(cat(at(v,'sphere.kine.global.posx'),r['x']),cat(at(v,'sphere.kine.global.posy'),r['y'])))
def cshape(v,r): m=pa(v); return both(*[cmat(m[f],r['p'][str(int(f))]) for f in m])
case('a71.shape.key3','cube();const mv=d=>{const q=ev(o())[7];o().v[7]=[0,1,2].map(k=>q[k]+d[k]);o().shapes.forEach(s=>s.w=0);dirty(o());changed()};run(\'SaveShapeKey "cube", , , 1\');mv([0,3,0]);run(\'SaveShapeKey "cube", , , 11\');const p={};frame=1;applyAnim();mv([0,-1,2]);p.z=0;run(\'SaveShapeKey "cube", , , 31\');[1,4,8,11,16,21,26,31,40].forEach(f=>{frame=f;applyAnim();p[f]=ev(o()).map(q=>q.slice())});return{p}',lambda v,r:cshape(v,r))
case('a71.shape.select.object','cube();prim("Cube","polymsh",1);const b=sel;b.name="sphere";b.v[7]=[4,7,4];dirty(b);run(\'SelectShapeKey "cube", "sphere"\');const a=by("cube"),s=a.shapes[0];return{n:s.name,d:s.v.map((q,i)=>q.map((x,k)=>x-a.rest[i][k])),p:{1:ev(a)}}',lambda v,r:both((r['n']=='sphere_ShapeKey',r['n']),cmat([num(q) for q in re.search(r'sphere_ShapeKey/clskey=([^}]*)}',v)[1].split(';') if q],r['d']),cshape(v,r)))
EC='const m=add({kind:"group",name:"Model",v:[],f:[],open:true});cube();const c=o();c.parent="Model";nul(3,4,5);run(\'ApplyCns "Position", "cube", "null"\');'
case('a73.ec.deactivate',EC+'const a=A70.crossing().length;run(\'DeactivateExternalConstraints "Model"\');by("null").pos=[9,9,9];applyCns();const p=c.pos.slice();run(\'ActivateExternalConstraints "Model"\');return{a,p,q:c.pos.slice()}',lambda v,r:('act=False' in v and r['a']==1 and r['p'][0]!=9 and r['q'][0]==9,r))
exec(TAIL)
