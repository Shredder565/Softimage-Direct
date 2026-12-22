# Next Softimage tests (workspace a54): which texture projection is the current (OGL) one, how Show Next / Previous OGL Projection
# step through them, and what the default material library holds after UnAssign / rename (for the Material Manager and the
# explorer's Materials scope). Names start with "k54.". No dialogs, tools or picks.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = ''
HELP += '''
Function CUV54(o)
  Dim m, u
  On Error Resume Next
  Set m = Nothing
  Set m = o.Material
  If m Is Nothing Then
    CUV54 = "nomat"
    Err.Clear
    Exit Function
  End If
  Set u = Nothing
  Set u = m.CurrentUV
  If Err.Number <> 0 Then
    CUV54 = "ERR(" & Err.Description & ")"
    Err.Clear
    Exit Function
  End If
  If u Is Nothing Then
    CUV54 = "none"
  Else
    CUV54 = u.Name
  End If
End Function
Function LIB54()
  Dim lib, m, s, n
  On Error Resume Next
  s = ""
  For Each lib In ActiveProject.ActiveScene.MaterialLibraries
    s = s & " lib=" & lib.Name & "["
    For Each m In lib.Items
      n = "?"
      n = m.UsedBy.Count
      s = s & m.Name & ":" & n & ","
      Err.Clear
    Next
    s = s & "]"
  Next
  LIB54 = s
End Function
'''
H = '  NewScene , False\n  Dim o, o2, s\n  On Error Resume Next\n  s = ""\n  Set o = CreatePrim("Cube", "MeshSurface")\n'
P = '  CreateProjection "%s", %s, %s, "Texture_Support", "Texture_Projection"\n  s = s & ERRS("CreateProjection")\n'
XY = ('siTxtPlanarXY', 'siTxtDefaultPlanarXY'); CYL = ('siTxtCylindrical', 'siTxtDefaultCylindrical'); SPH = ('siTxtSpherical', 'siTxtDefaultSpherical')
def proj(obj, t): return P % (obj, t[0], t[1])
CUR = '  s = s & " %s=" & CUV54(o)\n'
# the current projection after each new projection, then stepped forward and back on the selected cube
T('k54.ogl.cube.two', H + CUR % 'none' + proj('cube', XY) + CUR % 'one' + proj('cube', CYL) + CUR % 'two' + '''
  SelectObj "cube"
  ShowNextOGLProjection
  s = s & ERRS("next") & " next=" & CUV54(o)
  ShowNextOGLProjection
  s = s & ERRS("next2") & " next2=" & CUV54(o)
  ShowPreviousOGLProjection
  s = s & ERRS("prev") & " prev=" & CUV54(o)
  T = s & ERRS("end")''')
T('k54.ogl.cube.three', H + proj('cube', XY) + proj('cube', CYL) + proj('cube', SPH) + CUR % 'start' + '''
  SelectObj "cube"
  ShowNextOGLProjection
  s = s & " n1=" & CUV54(o)
  ShowNextOGLProjection
  s = s & " n2=" & CUV54(o)
  ShowNextOGLProjection
  s = s & " n3=" & CUV54(o)
  ShowPreviousOGLProjection
  s = s & " p1=" & CUV54(o)
  ShowPreviousOGLProjection
  s = s & " p2=" & CUV54(o)
  T = s & ERRS("end")''')
# two selected objects, one with two projections and one with one; and an unselected object is left alone
T('k54.ogl.two.objects', H + '''  Set o2 = CreatePrim("Sphere", "MeshSurface")
''' + proj('cube', XY) + proj('cube', CYL) + proj('sphere', XY) + '''
  s = s & " cube=" & CUV54(o) & " sphere=" & CUV54(o2)
  SelectObj "cube,sphere"
  ShowNextOGLProjection
  s = s & ERRS("next") & " next: cube=" & CUV54(o) & " sphere=" & CUV54(o2)
  SelectObj "sphere"
  ShowNextOGLProjection
  s = s & " sphere only: cube=" & CUV54(o) & " sphere=" & CUV54(o2)
  T = s & ERRS("end")''')
# the library after UnAssign: does the unused material stay, and what is the next new material called
T('k54.mat.lib.unassign', H + '''
  s = s & " start:" & LIB54()
  SelectObj "cube"
  ApplyShader "Material\\Phong", "cube", , , siLetLocalMaterialsOverlap
  s = s & ERRS("ApplyShader") & " applied:" & LIB54()
  SIUnAssignMaterial "cube"
  s = s & ERRS("SIUnAssignMaterial") & " unassigned:" & LIB54()
  ApplyShader "Material\\Lambert", "cube", , , siLetLocalMaterialsOverlap
  s = s & ERRS("ApplyShader2") & " again:" & LIB54() & MAT10(o)
  T = s & ERRS("end")''')
# renaming a material keeps it on its objects (both users see the new name)
T('k54.mat.rename', H + '''  Set o2 = CreatePrim("Sphere", "MeshSurface")
  ApplyShader "Material\\Phong", "cube", , , siLetLocalMaterialsOverlap
  SIAssignMaterial "sphere", "Sources.Materials.DefaultLib.Material"
  s = s & ERRS("assign") & " before:" & LIB54()
  SetValue "Sources.Materials.DefaultLib.Material.Name", "Shiny"
  s = s & ERRS("rename") & " after:" & LIB54() & MAT10(o) & MAT10(o2)
  T = s & ERRS("end")''')
