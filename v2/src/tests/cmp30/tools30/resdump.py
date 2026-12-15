import pefile,sys
B="/mnt/user-data/uploads/Softimage 2015 SP2/Application/bin/"
for n in sys.argv[1:]:
    pe=pefile.PE(B+n)
    print("##",n)
    if not hasattr(pe,'DIRECTORY_ENTRY_RESOURCE'): print(' no res'); continue
    for t in pe.DIRECTORY_ENTRY_RESOURCE.entries:
        tn=pefile.RESOURCE_TYPE.get(t.id,str(t.name))
        cnt=sum(len(e.directory.entries) for e in t.directory.entries)
        print(' ',tn,len(t.directory.entries))
