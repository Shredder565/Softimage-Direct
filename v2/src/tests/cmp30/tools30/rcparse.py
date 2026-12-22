import pefile,sys,struct,json
B="/mnt/user-data/uploads/Softimage 2015 SP2/Application/bin/"
def ustr(d,p):
    q=p
    while d[q:q+2]!=b'\0\0': q+=2
    return d[p:q].decode('utf-16le','replace'),q+2
def sz_or_ord(d,p):
    w=struct.unpack_from('<H',d,p)[0]
    if w==0: return None,p+2
    if w==0xffff: return ('#%d'%struct.unpack_from('<H',d,p+2)[0]),p+4
    return ustr(d,p)
def al4(p): return (p+3)&~3
CLS={0x80:'BUTTON',0x81:'EDIT',0x82:'STATIC',0x83:'LISTBOX',0x84:'SCROLLBAR',0x85:'COMBOBOX'}
def dialog(d):
    out={}
    ex = struct.unpack_from('<HH',d,0)==(1,0xffff)
    if ex:
        _,_,helpid,exstyle,style,n,x,y,cx,cy=struct.unpack_from('<HHIIIHhhhh',d,0); p=26
    else:
        style,exstyle,n,x,y,cx,cy=struct.unpack_from('<IIHhhhh',d,0); p=18
    menu,p=sz_or_ord(d,p); cls,p=sz_or_ord(d,p); title,p=ustr(d,p)
    if style&0x40:
        if ex: p+=6; font,p=ustr(d,p)
        else: p+=2; font,p=ustr(d,p)
    out.update(title=title,size=[cx,cy],items=[])
    for i in range(n):
        p=al4(p)
        if ex:
            hid,exs,st,x,y,cx,cy,cid=struct.unpack_from('<IIIhhhhI',d,p); p+=24
        else:
            st,exs,x,y,cx,cy,cid=struct.unpack_from('<IIhhhhH',d,p); p+=18
        w=struct.unpack_from('<H',d,p)[0]
        if w==0xffff: c=CLS.get(struct.unpack_from('<H',d,p+2)[0],'?'); p+=4
        else: c,p=ustr(d,p)
        t,p=sz_or_ord(d,p)
        ln=struct.unpack_from('<H',d,p)[0]; p+=2+ln
        out['items'].append(dict(id=cid,cls=c,text=t,rect=[x,y,cx,cy],style=hex(st)))
    return out
def menu(d):
    ver=struct.unpack_from('<H',d,0)[0]
    if ver==1:
        off=struct.unpack_from('<H',d,2)[0]; p=4+off
        def rd(p):
            items=[]
            while True:
                typ,state,mid,res=struct.unpack_from('<IIIH',d,p); p+=14
                t,p=ustr(d,p); p=al4(p)
                it={'text':t,'id':mid}
                if typ&0x800: it['sep']=1
                if res&1:
                    p+=4; it['sub'],p=rd(p)
                items.append(it)
                if res&0x80: return items,p
        return rd(p)[0]
    p=4
    def rd(p):
        items=[]
        while True:
            fl=struct.unpack_from('<H',d,p)[0]; p+=2
            if fl&0x10:
                t,p=ustr(d,p); sub,p=rd(p); items.append({'text':t,'sub':sub})
            else:
                mid=struct.unpack_from('<H',d,p)[0]; p+=2; t,p=ustr(d,p)
                items.append({'text':t,'id':mid} if t else {'sep':1})
            if fl&0x80: return items,p
    return rd(p)[0]
res={}
for n in sys.argv[1:]:
    pe=pefile.PE(B+n); r={'dialogs':{},'menus':{}}
    for t in pe.DIRECTORY_ENTRY_RESOURCE.entries:
        if t.id not in (4,5): continue
        for e in t.directory.entries:
            for l in e.directory.entries:
                da=l.data.struct
                d=pe.get_data(da.OffsetToData,da.Size)
                key=str(e.id if e.id is not None else e.name)
                try:
                    if t.id==5: r['dialogs'][key]=dialog(d)
                    else: r['menus'][key]=menu(d)
                except Exception as ex: r[key+'_err']=str(ex)
    res[n]=r
print(json.dumps(res,indent=1))
