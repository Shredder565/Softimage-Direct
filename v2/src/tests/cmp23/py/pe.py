import pefile,struct,sys
pe=pefile.PE('/home/claude/re/in/topologyop.dll',fast_load=True)
IB=pe.OPTIONAL_HEADER.ImageBase
def q(va): return struct.unpack('<Q',pe.get_data(va-IB,8))[0]
def d(va): return struct.unpack('<d',pe.get_data(va-IB,8))[0]
def f(va): return struct.unpack('<f',pe.get_data(va-IB,4))[0]
def vt(va,n=12): return [hex(q(va+8*i)) for i in range(n)]
if __name__=='__main__':
    for a in sys.argv[1:]: print(a,vt(int(a,16),int(sys.argv[0:1] and 12)))
