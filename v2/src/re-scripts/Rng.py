#@category afterimage
# Decompile every function whose entry lies in a range. Args: outdir start end [start end ...]
from ghidra.app.decompiler import DecompInterface
import os
a = getScriptArgs(); outd = a[0]
if not os.path.isdir(outd): os.makedirs(outd)
di = DecompInterface(); di.openProgram(currentProgram); fm = currentProgram.getFunctionManager()
idx = open(os.path.join(outd, "_index.txt"), "a")
for i in range(1, len(a), 2):
    lo = toAddr(a[i]); hi = toAddr(a[i + 1])
    for f in fm.getFunctions(lo, True):
        if f.getEntryPoint().compareTo(hi) >= 0: break
        n = f.getBody().getNumAddresses(); idx.write("%s %d\n" % (f.getEntryPoint(), n))
        if n < 40: continue
        r = di.decompileFunction(f, 120, monitor)
        if r.decompileCompleted(): open(os.path.join(outd, "%s.c" % f.getEntryPoint()), "w").write(r.getDecompiledFunction().getC())
idx.close()
