#@category afterimage
# Decompile the functions whose name matches a pattern, and what they call directly, into text files for reading.
import os, re
from ghidra.app.decompiler import DecompInterface
out, pat = getScriptArgs()[0], re.compile(getScriptArgs()[1])
if not os.path.isdir(out): os.makedirs(out)
di = DecompInterface(); di.openProgram(currentProgram); done = set(); idx = open(os.path.join(out, "_index.txt"), "w")
def dump(f, tag):
    if f.getEntryPoint() in done or f.isExternal(): return
    done.add(f.getEntryPoint()); res = di.decompileFunction(f, 90, monitor)
    idx.write("%s %s %d %s\n" % (f.getEntryPoint(), tag, f.getBody().getNumAddresses(), f.getName(True)))
    if res.decompileCompleted(): open(os.path.join(out, "%s.c" % f.getEntryPoint()), "w").write(res.getDecompiledFunction().getC().encode("utf-8", "replace"))
for f in currentProgram.getFunctionManager().getFunctions(True):
    if pat.search(f.getName(True)) or pat.search("@%s" % f.getEntryPoint()):
        dump(f, "M")
        for c in f.getCalledFunctions(monitor):
            if not c.isThunk(): dump(c, "c")
idx.close(); print("DUMPED %d" % len(done))
