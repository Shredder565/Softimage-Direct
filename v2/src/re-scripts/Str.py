#@category afterimage
# For each text given, list the functions that refer to it (written to a file, one line each).
from ghidra.program.util import DefinedDataIterator
out = open(getScriptArgs()[0], "w"); wants = [a.lower() for a in getScriptArgs()[1:]]
fm = currentProgram.getFunctionManager(); rm = currentProgram.getReferenceManager()
for d in DefinedDataIterator.definedStrings(currentProgram):
    try: s = d.getValue()
    except: continue
    if s is None: continue
    sl = unicode(s).lower()
    if any(w in sl for w in wants):
        refs = [r.getFromAddress() for r in rm.getReferencesTo(d.getAddress())]
        fs = sorted(set((str(fm.getFunctionContaining(a).getEntryPoint()) if fm.getFunctionContaining(a) else "data@" + str(a)) for a in refs))
        out.write("%s | %s | %s\n" % (d.getAddress(), s.encode("utf-8", "replace")[:70], " ".join(fs)[:300]))
out.close()
