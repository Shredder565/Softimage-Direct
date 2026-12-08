#@category afterimage
from ghidra.app.decompiler import DecompInterface
fm = currentProgram.getFunctionManager(); mem = currentProgram.getMemory(); args = getScriptArgs()
target = toAddr(args[0]); slots = [int(x, 16) for x in args[1:]]
di = DecompInterface(); di.openProgram(currentProgram)
def isfn(a):
    try: return fm.getFunctionAt(toAddr(mem.getLong(a) & 0xffffffffffffffff)) is not None
    except: return False
for r in getReferencesTo(target):
    if not r.getReferenceType().isData(): continue
    slot = r.getFromAddress(); base = slot
    while isfn(base.subtract(8)): base = base.subtract(8)
    print("VTABLE base %s ; target is slot 0x%x" % (base, slot.subtract(base)))
    for s in slots:
        f = fm.getFunctionAt(toAddr(mem.getLong(base.add(s)) & 0xffffffffffffffff))
        res = di.decompileFunction(f, 90, monitor)
        print("---- slot 0x%x -> %s size %d" % (s, f.getEntryPoint(), f.getBody().getNumAddresses()))
        print(res.getDecompiledFunction().getC()[:int(3500)] if res.decompileCompleted() else "FAILED")
