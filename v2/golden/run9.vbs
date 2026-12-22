' AfterImage measurement run, resumable: skips tests already in results7b.txt and any test that was running when Softimage stopped (listed in skipped.txt).
Dim fso, dir, parts, i, nm, code, r, out, helpers, nl, done, txt, cur
dir = CreateObject("WScript.Shell").SpecialFolders("MyDocuments") & "\AfterImageProbe\"
Set fso = CreateObject("Scripting.FileSystemObject")
helpers = fso.OpenTextFile(dir & "helpers7b.txt").ReadAll
parts = Split(fso.OpenTextFile(dir & "tests7b.txt").ReadAll, "'=== ")
Set done = CreateObject("Scripting.Dictionary")
If fso.FileExists(dir & "results7b.txt") Then
  For Each txt In Split(fso.OpenTextFile(dir & "results7b.txt").ReadAll, vbCrLf)
    If InStr(txt, vbTab) > 0 Then done(Left(txt, InStr(txt, vbTab) - 1)) = 1
  Next
End If
If fso.FileExists(dir & "current.txt") Then
 If fso.GetFile(dir & "current.txt").Size > 0 Then
  cur = Trim(fso.OpenTextFile(dir & "current.txt").ReadAll)
  If cur <> "" And Not done.Exists(cur) Then
    Set out = fso.OpenTextFile(dir & "results7b.txt", 8, True)
    out.WriteLine cur & vbTab & "ERROR CRASHED Softimage stopped during this test"
    out.Close
    done(cur) = 1
  End If
 End If
End If
For i = 1 To UBound(parts)
  nl = InStr(parts(i), vbCrLf)
  nm = Left(parts(i), nl - 1)
  If Not done.Exists(nm) Then
    code = Mid(parts(i), nl + 2)
    Set out = fso.CreateTextFile(dir & "current.txt", True)
    out.Write nm
    out.Close
    r = ""
    On Error Resume Next
    Err.Clear
    r = Application.ExecuteScriptCode(helpers & vbCrLf & code, "VBScript", "T")
    If Err.Number <> 0 Then r = "ERROR " & Err.Description
    On Error GoTo 0
    Set out = fso.OpenTextFile(dir & "results7b.txt", 8, True)
    out.WriteLine nm & vbTab & Replace(Replace(CStr(r), vbCr, " "), vbLf, " ")
    out.Close
  End If
Next
Set out = fso.CreateTextFile(dir & "current.txt", True)
out.Close
Set out = fso.OpenTextFile(dir & "results7b.txt", 8, True)
out.WriteLine "DONE" & vbTab & UBound(parts)
out.Close
