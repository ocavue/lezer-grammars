Module Statements
    Sub Main(args As String())
        Dim x As Integer = 5, y = 10
        Static calls As Integer
        Const Limit = 100

        If x > 1 Then
            Console.WriteLine("big")
        ElseIf x = 1 Then
            Console.WriteLine("one")
        Else
            Console.WriteLine("small")
        End If

        If x > 1 Then Console.WriteLine("a") Else Console.WriteLine("b")
        If x = 0 Then Return
        If y > 2 Then x = 1 : y = 2 Else x = 3
        IF x <> y THEN x += 1

        Select Case x
            Case 1, 2
                y = 0
            Case 3 To 5
                y = 1
            Case Is > 10, Is <= -10
                y = 2
            Case Else
                y = 3
        End Select

        For i As Integer = 0 To 10 Step 2
            If i = 4 Then Continue For
            If i = 8 Then Exit For
        Next i

        For Each arg In args
            Console.WriteLine(arg)
        Next

        Do While x < 100
            x *= 2
        Loop

        Do
            x -= 1
        Loop Until x <= 0

        Do Until x > 5
            x += 1
            If x = 3 Then Exit Do
        Loop

        While y > 0
            y -= 1
        End While

        Try
            Throw New InvalidOperationException("oops")
        Catch ex As IOException When ex.HResult = 5
            Console.WriteLine(ex.Message)
        Catch ex As Exception
            Throw
        Finally
            calls += 1
        End Try

        Using reader As New StreamReader("a.txt"), writer = New StringWriter()
            writer.Write(reader.ReadToEnd())
        End Using

        SyncLock lockObject
            calls += 1
        End SyncLock

        With New StringBuilder()
            .Append("a")
            .Append(.Length)
        End With

        Dim arr(9) As Integer
        ReDim Preserve arr(19)
        For arr(0) = 1 To 3
        Next
        For Each arr(1) In New Integer() {1, 2}
        Next
        Dim act As Action = Sub() If arr(0) > 1 Then arr = Nothing Else Console.WriteLine()
        Task.Run(Sub() If arr Is Nothing Then Console.WriteLine())
        Dim value = Function()
                        Return 1
                    End Function()
        Erase arr

        On Error GoTo Handler
        On Error Resume Next
        GoTo Done
Handler:
        Resume Next
Done:
        Stop
    End Sub
End Module
