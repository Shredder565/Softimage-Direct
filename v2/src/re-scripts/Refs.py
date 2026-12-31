#@category afterimage
for a in getScriptArgs():
    print("REFS %s: %s" % (a, ["%s:%s" % (r.getFromAddress(), r.getReferenceType()) for r in getReferencesTo(toAddr(a))]))
