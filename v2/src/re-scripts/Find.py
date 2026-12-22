# Ghidra script: print functions that reference strings matching a pattern, and their decompilation
#@category afterimage
from ghidra.app.decompiler import DecompInterface
from ghidra.program.model.data import StringDataInstance
import re
args = getScriptArgs(); pat = re.compile(args[0]); limit = int(args[1]) if len(args) > 1 else 3000
di = DecompInterface(); di.openProgram(currentProgram)
fm = currentProgram.getFunctionManager(); listing = currentProgram.getListing(); seen = set()
it = listing.getDefinedData(True)
while it.hasNext():
    d = it.next()
    try:
        s = StringDataInstance.getStringDataInstance(d).getStringValue()
    except: s = None
    if not s or not pat.search(s): continue
    print("STRING %s %r" % (d.getAddress(), s[:60]))
    for r in getReferencesTo(d.getAddress()):
        f = fm.getFunctionContaining(r.getFromAddress())
        print("  REF from %s in %s" % (r.getFromAddress(), f.getName() if f else None))
        if f and f.getEntryPoint() not in seen:
            seen.add(f.getEntryPoint()); res = di.decompileFunction(f, 60, monitor)
            if res.decompileCompleted(): print(res.getDecompiledFunction().getC()[:limit])
