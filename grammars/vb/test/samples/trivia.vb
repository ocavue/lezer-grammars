' A line comment
REM An old style comment
rem lower case too
''' <summary>
''' Doc comment with <c>code</c>.
''' </summary>
#Const DEBUG_MODE = True
#Region "Helpers"
Module Trivia
#If DEBUG_MODE Then
    Const Mode = "debug"
#ElseIf RELEASE Then
    Const Mode = "release"
#Else
    Const Mode = "other"
#End If

    <Obsolete("Use Run2"), CLSCompliant(False)>
    Sub Run(<Out> ByRef x As Integer)
        Dim total = 1 + _
            2 + ' comment after continuation
            3
        Dim list = New List(Of Integer) From {
            1,
            2
        }
        Call Foo(1,
                 2
        )
        x = 1 : x = 2 ' two statements
        Dim doc = <root>
                      <item id="1"><%= total %></item>
                      <!-- comment -->
                      <empty/>
                  </root>
        Dim name = doc.<item>.@id
        Dim all = doc...<item>
        Dim frag = <?xml version="1.0"?><a>text</a>
        If total < 5 AndAlso total > 1 Then x = 3
    End Sub

    Function Attr() As <CLSCompliant(True)> Integer
        Return 0
    End Function
End Module
#End Region
