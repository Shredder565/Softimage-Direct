' AfterImage measurement run. Each test builds a small scene in Softimage, applies one command and writes what came out to results.txt.
' Nothing outside this folder is written.
Dim fso, dir, parts, i, nm, code, r, out, helpers, nl
dir = "C:\Users\Neil\Documents\AfterImageProbe\"
Set fso = CreateObject("Scripting.FileSystemObject")
helpers = fso.OpenTextFile(dir & "helpers.txt").ReadAll
parts = Split(fso.OpenTextFile(dir & "tests.txt").ReadAll, "'=== ")
If fso.FileExists(dir & "results.txt") Then fso.DeleteFile dir & "results.txt"
For i = 1 To UBound(parts)
  nl = InStr(parts(i), vbCrLf)
  nm = Left(parts(i), nl - 1)
  code = Mid(parts(i), nl + 2)
  r = ""
  On Error Resume Next
  Err.Clear
  r = Application.ExecuteScriptCode(helpers & vbCrLf & code, "VBScript", "T")
  If Err.Number <> 0 Then r = "ERROR " & Err.Description
  On Error GoTo 0
  Set out = fso.OpenTextFile(dir & "results.txt", 8, True)
  out.WriteLine nm & vbTab & Replace(Replace(CStr(r), vbCr, " "), vbLf, " ")
  out.Close
Next
Set out = fso.OpenTextFile(dir & "results.txt", 8, True)
out.WriteLine "DONE" & vbTab & UBound(parts)
out.Close
