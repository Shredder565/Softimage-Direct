import olefile,re,glob,os,struct,uuid,json
SP='/mnt/user-data/uploads/Softimage/ADSK/SI/Application/spdl/'
PR='/mnt/user-data/uploads/Softimage/ADSK/SI/Data/DSPresets/Constraints/'
ALL={}
for f in glob.glob(SP+'*.spdl'):
    t=open(f,errors='ignore').read()
    for x in re.finditer(r'Parameter\s+"([^"]+)"[^{]*?\{\s*(?:[^}]*?)GUID\s*=\s*\{([0-9A-Fa-f-]+)\}',t,re.S): ALL.setdefault(uuid.UUID(x.group(2)).bytes_le,x.group(1))
def num(b):
    m=b[0]
    if m==0xff: return 0.0,1
    if m==0xfe: return 1.0,1
    if m==0xfd: return -1.0,1
    if m==0xfc: return round(struct.unpack_from('<d',b,1)[0],6),9
    if m==0xfb: return round(struct.unpack_from('<f',b,1)[0],6),5
    if m==0xfa: return struct.unpack_from('<i',b,1)[0],5
    if m==0xf9: return struct.unpack_from('<h',b,1)[0],3
    if m==0xf8: return struct.unpack_from('<b',b,1)[0],2
    if m>=0xf0: return m-0xf0,1
    return None,0
out={}
for f in sorted(glob.glob(PR+'*.Preset')):
    try: d=olefile.OleFileIO(f).openstream('PersistedObject').read()
    except Exception: continue
    r={}
    for m in re.finditer(rb'[\x84\x04]([\x01-\x7f])\x00',d):
        i=m.start(); g=d[i+3:i+19]
        if g not in ALL or i+21>len(d): continue
        vt=struct.unpack_from('<H',d,i+19)[0]; p=d[i+21:i+31]+b'\0'*10; big=len(d)>250 and b'CFD3' in d or False
        full={5:8,4:4,3:4,2:2,0x13:4}.get(vt)
        nid=d[i+1]+1; ok=lambda j: j>=len(d)-3 or (d[j] in(0x84,0x04) and d[j+1]==nid and d[j+2]==0)
        if vt in(0xb,0x11,0x10): v=p[0]!=0 if vt==0xb else p[0]
        elif full and ok(i+21+full) and not (p[0]>=0xf0 and ok(i+21+num(p)[1])): v=round(struct.unpack_from('<d',p)[0],6) if vt==5 else round(struct.unpack_from('<f',p)[0],6) if vt==4 else int.from_bytes(p[:full],'little',signed=True)
        else: v=num(p)[0]
        r[ALL[g]]=v
    out[os.path.basename(f)[:-7]]=r
json.dump(out,open('factory-cns.json','w'))
for k,v in out.items(): print(k,json.dumps(v,separators=(',',':'))[:330])
