import math,sys
from score import *
from data import *
def run_to(name,ratio,opt=None,P=None):
    P0,F=prim(name); P=P or P0
    n=len(P); keep=max(4,n-int(math.floor((n+0.5)*ratio/100+1e-12)))
    R=Red(P,F,opt); M=R.M
    while M.nv>keep:
        n0=M.nv; R.run(keep)
        if M.nv==n0: break
    return state(M),keep
def tests():
    out=[]
    for key,name,ratio in [('topo.PolygonReduction.Cube.obj','Cube',50),('topo.PolygonReduction.Grid.obj','Grid',50),('topo.PolygonReduction.Sphere.obj','Sphere',50),
                           ('topo.reduce.ratio25','Sphere',25),('topo.reduce.ratio75','Sphere',75),('topo.reduce.ratio90','Sphere',90)]:
        Q,FQ=geo(R1[key]); out.append((key,name,ratio,Q))
    return out
if __name__=='__main__':
    for key,name,ratio,Q in tests():
        S,keep=run_to(name,ratio)
        print(key,keep,len(Q),'MATCH' if same(S,Q) else 'diff')
