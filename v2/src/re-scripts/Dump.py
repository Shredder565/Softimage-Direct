#@category afterimage
# Decompile every function of the program into one text file per function, for reading and searching offline.
import os
from ghidra.app.decompiler import DecompInterface
out = getScriptArgs()[0]
if not os.path.isdir(out): os.makedirs(out)
di = DecompInterface(); di.openProgram(currentProgram); n = 0; idx = open(os.path.join(out, "_index.txt"), "w")
for f in currentProgram.getFunctionManager().getFunctions(True):
    if f.isThunk() or f.isExternal(): continue
    res = di.decompileFunction(f, 60, monitor)
    callees = sorted(set(c.getName() for c in f.getCalledFunctions(monitor)))
    idx.write("%s %d %s\n" % (f.getEntryPoint(), f.getBody().getNumAddresses(), " ".join(callees)[:300]))
    if res.decompileCompleted():
        open(os.path.join(out, "%s.c" % f.getEntryPoint()), "w").write(res.getDecompiledFunction().getC().encode("utf-8", "replace")); n += 1
idx.close(); print("DUMPED %d" % n)
