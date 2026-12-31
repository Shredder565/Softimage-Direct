import pefile,struct,json,sys
pe=pefile.PE("/mnt/user-data/uploads/Softimage 2015 SP2/Application/bin/"+sys.argv[1])
out={}
for t in pe.DIRECTORY_ENTRY_RESOURCE.entries:
    if t.id!=240: continue
    for e in t.directory.entries:
        da=e.directory.entries[0].data.struct; d=pe.get_data(da.OffsetToData,da.Size)
        props={}; p=0
        while p<len(d)-12:
            if d[p]==8 and d[p+1]==0:
                l1,l2=struct.unpack_from('<II',d,p+4)
                if l1==l2 and 2<=l1<64 and l1%2==0:
                    try: name=d[p+12:p+12+l1].decode('utf-16le')
                    except: name=None
                    if name and name.isalnum():
                        q=p+12+l1; vl=struct.unpack_from('<I',d,q)[0]
                        if vl<4000:
                            v=d[q+4:q+4+vl]
                            try: v=v.decode('utf-16le')
                            except: v=v.hex()
                            props[name]=v; p=q+4+vl; continue
            p+=1
        out[str(e.id)]=props
json.dump(out,open(sys.argv[2],'w'),indent=1)
for k,v in out.items():
    print('==',k)
    for n in ('Style','BaseState','Library','Regions','Ids','Caption','Tooltip'):
        if n in v: print('  ',n,'=',repr(v[n]))
