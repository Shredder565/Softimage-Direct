#@category afterimage
# Decompile the routines held in a table of addresses. Args: outdir tableAddress slot [slot...]
from ghidra.app.decompiler import DecompInterface
import os
a = getScriptArgs(); outd = a[0]
if not os.path.isdir(outd): os.makedirs(outd)
di = DecompInterface(); di.openProgram(currentProgram); fm = currentProgram.getFunctionManager()
base = toAddr(a[1])
for s in a[2:]:
    p = toAddr(getLong(base.add(8 * int(s))))
    f = fm.getFunctionContaining(p)
    if f is None:
        disassemble(p); f = createFunction(p, None)
    if f is None: continue
    r = di.decompileFunction(f, 120, monitor)
    if r.decompileCompleted(): open(os.path.join(outd, "slot%s_%s.c" % (s, f.getEntryPoint())), "w").write(r.getDecompiledFunction().getC())
