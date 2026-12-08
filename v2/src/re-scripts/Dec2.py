#@category afterimage
# create (if needed) and decompile functions at given addresses; write each to the dump folder
import os
from ghidra.app.decompiler import DecompInterface
from ghidra.app.cmd.disassemble import DisassembleCommand
args = getScriptArgs(); out = args[0]; di = DecompInterface(); di.openProgram(currentProgram); fm = currentProgram.getFunctionManager(); n = 0
for a in open(args[1]).read().split():
    ad = toAddr(a)
    if fm.getFunctionAt(ad) is None:
        DisassembleCommand(ad, None, True).applyTo(currentProgram); createFunction(ad, None)
    f = fm.getFunctionAt(ad)
    if f is None: continue
    res = di.decompileFunction(f, 60, monitor)
    if res.decompileCompleted():
        open(os.path.join(out, "%s.c" % a), "w").write(res.getDecompiledFunction().getC().encode("utf-8", "replace")); n += 1
print("ADDED %d" % n)
