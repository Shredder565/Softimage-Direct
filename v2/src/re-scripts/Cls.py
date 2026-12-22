#@category afterimage
# For each address given, write the functions that refer to it and their sizes.
a = getScriptArgs(); out = open(a[0], "w"); fm = currentProgram.getFunctionManager(); rm = currentProgram.getReferenceManager()
for s in a[1:]:
    ad = toAddr(s); fs = {}
    for r in rm.getReferencesTo(ad):
        f = fm.getFunctionContaining(r.getFromAddress())
        fs[str(f.getEntryPoint()) if f else "data@%s" % r.getFromAddress()] = f.getBody().getNumAddresses() if f else 0
    out.write("%s: %s\n" % (s, " ".join("%s(%d)" % kv for kv in sorted(fs.items()))))
out.close()
