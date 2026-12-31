import sys,struct,os,json
D="/mnt/user-data/uploads/Softimage 2015 SP2/Application/Dictionary/en"
out={}
for fn in sorted(os.listdir(D)):
    b=open(os.path.join(D,fn),'rb').read()
    n=struct.unpack('>I',b[4:8])[0]; p=8; ents=[]
    while p+4<=len(b):
        i=struct.unpack('>I',b[p:p+4])[0]; p+=4
        q=p
        while q+1<len(b) and not (b[q]==0 and b[q+1]==0): q+=2
        s=b[p:q].decode("utf-16le","replace"); p=q+2; p=(p+3)&~3
        ents.append([i,s])
    out[fn]=ents
json.dump(out,open('/home/claude/work/a30/dict_en.json','w'),indent=0)
for fn,e in out.items():
    print('##',fn,len(e))
    for i,s in e: print(i,repr(s))
