Option Explicit

Dim fso, file, count
Set fso = CreateObject("Scripting.FileSystemObject")
count = 0

Sub ShowMessage(text)
    WScript.Echo "Message: " & text
    MsgBox text, vbOKOnly, "Title"
End Sub

Function Square(n)
    Square = n * n
End Function

Class Counter
    Private m_value

    Public Property Get Value()
        Value = m_value
    End Property

    Public Property Let Value(v)
        m_value = v
    End Property

    Private Sub Class_Initialize()
        m_value = 0
    End Sub
End Class

On Error Resume Next
For Each file In fso.GetFolder(".").Files
    count = count + 1
Next
If Err.Number <> 0 Then WScript.Echo "error" : Err.Clear
ShowMessage CStr(Square(count))
While count > 0
    count = count - 1
Wend
Debug.Print "done"; count
