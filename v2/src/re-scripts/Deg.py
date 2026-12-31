#@category afterimage
import struct
from ghidra.app.decompiler import DecompInterface
mem = currentProgram.getMemory(); fm = currentProgram.getFunctionManager()
args = getScriptArgs(); mode = args[0] if args else "list"
pat = struct.pack("<d", 0.017453292519943295)
hits = []; a = mem.findBytes(currentProgram.getMinAddress(), pat, None, True, monitor)
while a is not None:
    hits.append(a); a = mem.findBytes(a.add(1), pat, None, True, monitor)
funcs = {}
for h in hits:
    for r in getReferencesTo(h):
        f = fm.getFunctionContaining(r.getFromAddress())
        if f: funcs[f.getEntryPoint()] = f
print("CONST at %s ; %d functions" % (hits, len(funcs)))
if mode == "list":
    for e in sorted(funcs):
        f = funcs[e]; callees = sorted(set(c.getName() for c in f.getCalledFunctions(monitor)))
        print("FUNC %s size %d calls %s" % (e, f.getBody().getNumAddresses(), " ".join(callees)[:160]))
else:
    di = DecompInterface(); di.openProgram(currentProgram)
    for name in args[1:]:
        f = fm.getFunctionAt(toAddr(name)); res = di.decompileFunction(f, 90, monitor)
        print("==== %s" % name); print(res.getDecompiledFunction().getC() if res.decompileCompleted() else "FAILED")
