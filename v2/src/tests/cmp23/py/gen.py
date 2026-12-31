import math, struct
from data import prim
def f32(x): return struct.unpack('f',struct.pack('f',x))[0]
def sphere(mode='d'):
    P=[None]*58; R=4.0
    P[0]=(0.0,-R,0.0); P[1]=(0.0,R,0.0)
    for j in range(8):
        for i in range(1,8):
            if mode=='d':
                th=i*math.pi/8; ph=j*2*math.pi/8
                y=-R*math.cos(th); r=R*math.sin(th); x=-r*math.cos(ph); z=r*math.sin(ph)
            elif mode=='d2':
                th=-math.pi/2+i*math.pi/8; ph=j*math.pi/4
                y=R*math.sin(th); r=R*math.cos(th); x=-r*math.cos(ph); z=r*math.sin(ph)
            elif mode=='d3':
                th=i*math.pi/8; ph=j*2*math.pi/8
                y=-R*math.cos(th); x=-R*math.sin(th)*math.cos(ph); z=R*math.sin(th)*math.sin(ph)
            P[2+j*7+i-1]=(x+0.0,y+0.0,z+0.0)
    if mode.endswith('f'): pass
    return P
def check(name,P):
    G,_=prim(name)
    return max(max(abs(a-b) for a,b in zip(p,q)) for p,q in zip(P,G))
if __name__=='__main__':
    for m in ['d','d2','d3']: print(m,check('Sphere',sphere(m)))

def sphere_v(th_mode,ph_mode,rmode,f=False):
    R=4.0; P=[None]*58; P[0]=(0.0,-R,0.0); P[1]=(0.0,R,0.0)
    for j in range(8):
        for i in range(1,8):
            if th_mode==0: th=i*math.pi/8; cy=-math.cos(th); sy=math.sin(th)
            elif th_mode==1: th=-math.pi/2+i*math.pi/8; cy=math.sin(th); sy=math.cos(th)
            elif th_mode==2: th=i*(math.pi/8); cy=-math.cos(th); sy=math.sin(th)
            else: th=math.pi-i*math.pi/8; cy=math.cos(th); sy=math.sin(th)
            if ph_mode==0: ph=j*2*math.pi/8
            elif ph_mode==1: ph=j*(math.pi/4)
            elif ph_mode==2: ph=math.pi-j*2*math.pi/8
            else: ph=j*(2*math.pi)/8
            if ph_mode==2: cx=math.cos(ph); sz=math.sin(ph)
            else: cx=-math.cos(ph); sz=math.sin(ph)
            if rmode==0: x=R*sy*cx; y=R*cy; z=R*sy*sz
            else: r=R*sy; x=r*cx; y=R*cy; z=r*sz
            p=(x+0.0,y+0.0,z+0.0)
            if f: p=tuple(f32(c) for c in p)
            P[2+j*7+i-1]=p
    return P

def torus():
    P=[]
    for j in range(8):
        b=j*2*math.pi/8
        for i in range(8):
            a=i*2*math.pi/8
            rr=3.0+1.0*math.cos(a)
            P.append((-rr*math.cos(b)+0.0, 1.0*math.sin(a)+0.0, rr*math.sin(b)+0.0))
    return P
def icosa(R=4.0001):
    y=R/math.sqrt(5); r=2*R/math.sqrt(5)
    def pt(deg,yy): t=math.radians(deg); return (r*math.cos(t)+0.0,yy,r*math.sin(t)+0.0)
    P=[None]*12
    P[0]=pt(18,y); P[1]=pt(162,y); P[2]=pt(-18,-y); P[3]=pt(198,-y); P[4]=pt(54,-y); P[5]=pt(-54,y)
    P[6]=pt(126,-y); P[7]=pt(-126,y); P[8]=pt(90,y); P[9]=(0.0,-R,0.0); P[10]=(0.0,R,0.0); P[11]=pt(-90,-y)
    return P
