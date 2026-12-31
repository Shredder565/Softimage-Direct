# Softimage tests for Birail and Curve Fillet (round 22, after softimage-results5). Style of /home/claude/probe/gen5.py: one T(name, body) per
# test; uses that file's HELP (GEO, PARAMS, R, POS, LASTOBJ) plus its PORTS and LINE3 helpers, and adds CURVE3 (a degree-3 curve through 4 points).
# exec(open('/home/claude/work/a22/next_tests_gen6.py').read()) after gen5.py's helpers, then HELP += GEN6_HELP.
GEN6_HELP = r'''
Function CURVE3(nm, a, b, c, d)
  SICreateCurve nm, 3, 0
  SIAddPointOnCurveAtEnd nm, a(0), a(1), a(2), False
  SIAddPointOnCurveAtEnd nm, b(0), b(1), b(2), False
  SIAddPointOnCurveAtEnd nm, c(0), c(1), c(2), False
  SIAddPointOnCurveAtEnd nm, d(0), d(1), d(2), False
  Set CURVE3 = Dictionary.GetObject(nm)
End Function
'''
def _gen(name, op, fam, setup, inputs, sets=()):
    s = '\n'.join('  ops(0).Parameters("%s").Value = %s\n  T = T & " <<%s=%s>> " & GEO(o) & PARAMS(ops(0))' % (k, v, k, v) for k, v in sets)
    T(name, f'''
  NewScene , False
  Dim ops, o, n
  On Error Resume Next
  {setup}
  T = "setup:" & Err.Description
  Err.Clear
  n = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("{op}", "{fam}", "{inputs}", 3, siPersistentOperation, siKeepGenOpInputs)
  T = T & " apply:" & Err.Description & " new=" & (ActiveSceneRoot.Children.Count - n)
  Err.Clear
  Set o = LASTOBJ()
  T = T & " " & o.Name & " " & GEO(o) & PORTS(ops(0)) & PARAMS(ops(0))
{s}
''')
# ---------------------------------------------------------------- Curve Fillet: the four batch-5 cases did not settle the rule (start/end points and
# handle lengths; 'rad' was never changed). Each case sets the listed values one after another on the same operator (cumulative, not put back)
# and reads the curve and settings after each.
FIL = {
 'corner90':  'LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0) : LINE3 "b", Array(0, 0, 0), Array(0, 4, 0)',
 'corner90rev': 'LINE3 "a", Array(0, 0, 0), Array(-4, 0, 0) : LINE3 "b", Array(0, 4, 0), Array(0, 0, 0)',
 'corner90gap': 'LINE3 "a", Array(-4, 0, 0), Array(-1, 0, 0) : LINE3 "b", Array(0, 1, 0), Array(0, 4, 0)',
 'corner60':  'LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0) : LINE3 "b", Array(0, 0, 0), Array(2, 3.4641, 0)',
 'corner120': 'LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0) : LINE3 "b", Array(0, 0, 0), Array(-2, 3.4641, 0)',
 'long':      'LINE3 "a", Array(-8, 0, 0), Array(0, 0, 0) : LINE3 "b", Array(0, 0, 0), Array(0, 8, 0)',
 'short':     'LINE3 "a", Array(-2, 0, 0), Array(0, 0, 0) : LINE3 "b", Array(0, 0, 0), Array(0, 2, 0)',
 'cross':     'LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0) : LINE3 "b", Array(-1, -3, 0), Array(1, 3, 0)',
 'parallel':  'LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0) : LINE3 "b", Array(0, 2, 0), Array(-4, 2, 0)',
 'arcs':      'CreatePrim "Arc", "NurbsCurve" : CreatePrim "Arc", "NurbsCurve" : Rotate "arc1", 0, 0, 90 : Translate "arc1", 4, 0, 0',
 'deg3':      'CURVE3 "a", Array(-4, 0, 0), Array(-3, 1, 0), Array(-1, 1, 0), Array(0, 0, 0) : CURVE3 "b", Array(0, 0, 0), Array(1, 1, 0), Array(1, 3, 0), Array(0, 4, 0)',
 'space':     'LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0) : LINE3 "b", Array(0, 0, 1), Array(0, 4, 1)',
}
for tag, setup in FIL.items():
    inp = "arc;arc1" if tag == 'arcs' else "a;b"
    _gen(f"gen6.CrvFillet.{tag}", "CrvFillet", "NurbsCurve", setup, inp, [("rad", 0.5), ("rad", 2), ("rad", 0.1), ("inputreadregion", 0), ("inputreadregion", 1), ("inputreadregion", 2)])
    if tag in ('corner90', 'cross'):
        _gen(f"gen6.CrvFillet.{tag}.swap", "CrvFillet", "NurbsCurve", setup, "b;a", [("rad", 0.5), ("rad", 2)])
# ---------------------------------------------------------------- Birail: curved rails, rails of different structure, profiles off the rails, settings
RAILS = {
 'straight': 'LINE3 "rail1", Array(-2, 0, -4), Array(-2, 0, 4) : LINE3 "rail2", Array(2, 0, -4), Array(2, 0, 4)',
 'curved':   'CURVE3 "rail1", Array(-2, 0, -4), Array(-3, 0, -1), Array(-3, 0, 1), Array(-2, 0, 4) : CURVE3 "rail2", Array(2, 0, -4), Array(3, 0, -1), Array(3, 0, 1), Array(2, 0, 4)',
 'bent':     'CURVE3 "rail1", Array(-2, 0, -4), Array(-2, 0, 0), Array(-2, 0, 2), Array(-6, 0, 4) : CURVE3 "rail2", Array(2, 0, -4), Array(2, 0, 0), Array(2, 0, 2), Array(-2, 0, 6)',
 'mixed':    'LINE3 "rail1", Array(-2, 0, -4), Array(-2, 0, 4) : CURVE3 "rail2", Array(2, 0, -4), Array(3, 1, -1), Array(3, -1, 1), Array(2, 0, 4)',
 'widen':    'LINE3 "rail1", Array(-2, 0, -4), Array(-4, 0, 4) : LINE3 "rail2", Array(2, 0, -4), Array(4, 0, 4)',
 'climb':    'LINE3 "rail1", Array(-2, 0, -4), Array(-2, 2, 4) : LINE3 "rail2", Array(2, 0, -4), Array(2, 0, 4)',
}
PROF = {
 'arc':     'CreatePrim "Arc", "NurbsCurve" : Rotate "arc", 0, 0, 90 : Scale "arc", 0.5, 0.5, 0.5 : Translate "arc", 0, 0, -4',
 'arcmid':  'CreatePrim "Arc", "NurbsCurve" : Rotate "arc", 0, 0, 90 : Scale "arc", 0.5, 0.5, 0.5 : Translate "arc", 0, 0, 0',
 'arcoff':  'CreatePrim "Arc", "NurbsCurve" : Rotate "arc", 0, 0, 90 : Scale "arc", 0.25, 0.25, 0.25 : Translate "arc", 0, 3, -6',
 'arcrev':  'CreatePrim "Arc", "NurbsCurve" : Rotate "arc", 0, 0, -90 : Scale "arc", 0.5, 0.5, 0.5 : Translate "arc", 0, 0, -4',
 'circle':  'CreatePrim "Circle", "NurbsCurve" : Rotate "circle", 90, 0, 0 : Scale "circle", 0.5, 0.5, 0.5 : Translate "circle", 0, 2, -4',
}
for rt, rs in RAILS.items():
    for pt, ps in PROF.items():
        if rt != 'straight' and pt not in ('arc', 'arcoff'): continue
        for fam in ("MeshSurface", "NurbsSurface"):
            _gen(f"gen6.Birail.{rt}.{pt}.{fam}", "Birail", fam, rs + " : " + ps, "arc;rail1;rail2".replace("arc", "circle" if pt == 'circle' else "arc"))
for sets, tag in [([("subdivtype", 1), ("subdivu", 4), ("subdivv", 3)], "subdiv1"), ([("subdivuperspan", 2), ("subdivvperspan", 3)], "perspan"), ([("align", 0)], "align0"), ([("align", 1)], "align1"), ([("snap", 0)], "snap0")]:
    _gen(f"gen6.Birail.curved.arc.{tag}", "Birail", "MeshSurface", RAILS['curved'] + " : " + PROF['arc'], "arc;rail1;rail2", sets)
