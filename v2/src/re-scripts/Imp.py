#@category afterimage
# Decompile every function that uses an imported routine whose name matches a pattern. Args: outdir pattern
from ghidra.app.decompiler import DecompInterface
import re, os
a = getScriptArgs(); outd = a[0]; pat = re.compile(a[1])
if not os.path.isdir(outd): os.makedirs(outd)
di = DecompInterface(); di.openProgram(currentProgram)
fm = currentProgram.getFunctionManager(); rm = currentProgram.getReferenceManager(); st = currentProgram.getSymbolTable()
idx = open(os.path.join(outd, "_index.txt"), "w"); done = set()
for s in st.getExternalSymbols():
    if not pat.search(s.getName(True)): continue
    todo = [s.getAddress()]; fs = set(); seen = set()
    while todo:
        ad = todo.pop()
        if ad in seen: continue
        seen.add(ad)
        for r in rm.getReferencesTo(ad):
            f = fm.getFunctionContaining(r.getFromAddress())
            if f is None: todo.append(r.getFromAddress())
            elif f.isThunk() or f.getBody().getNumAddresses() < 12: todo.append(f.getEntryPoint())
            else: fs.add(f)
    for f in fs:
        idx.write("%s | %s | %d\n" % (s.getName(True), f.getEntryPoint(), f.getBody().getNumAddresses()))
        if f.getEntryPoint() in done: continue
        done.add(f.getEntryPoint())
        r = di.decompileFunction(f, 120, monitor)
        if r.decompileCompleted(): open(os.path.join(outd, "%s.c" % f.getEntryPoint()), "w").write(r.getDecompiledFunction().getC())
idx.close()
