Module Expressions
    Sub Run()
        Dim a = 1 + 2 * 3 - 4 / 2 ^ 2
        Dim b = 7 \ 2 Mod 3
        Dim c = "a" & "b" & CStr(a)
        Dim d = a << 2 >> 1
        Dim e = a > 1 AndAlso b < 2 OrElse Not c = "x"
        Dim f = a And b Or c Xor d
        Dim g = TypeOf obj Is String
        Dim h = TypeOf obj IsNot Integer
        Dim i = obj Is Nothing OrElse obj IsNot other
        Dim j = name Like "A*"
        Dim k = If(a > 1, "yes", "no")
        Dim l = If(obj, other)
        Dim m = CType(obj, String)
        Dim n = DirectCast(obj, IDisposable)
        Dim o = TryCast(obj, Stream)
        Dim p = GetType(List(Of Integer))
        Dim q = NameOf(Run)
        Dim r = customer?.Address?.City
        Dim s = items?(0)
        Dim t = dict!key
        Dim u = New Integer() {1, 2, 3}
        Dim v = New With {.Name = "x", Key .Id = 1}
        Dim w As New Dictionary(Of String, Integer) From {{"a", 1}, {"b", 2}}
        Dim x = {1, 2, 3}
        Dim y(,) As Double = {{1, 2}, {3, 4}}
        Dim z As Integer? = Nothing
        Dim jagged()() As Integer
        Dim nullable As Nullable(Of Integer)
        Dim add = Function(n1, n2) n1 + n2
        Dim square = Function(n As Integer) As Integer
                         Return n * n
                     End Function
        Dim show = Sub(msg) Console.WriteLine(msg)
        Dim run = Async Sub()
                      Await Task.Delay(1)
                  End Sub
        Dim total = list.Where(Function(item) item.Price > 10).
            Sum(Function(item) item.Price)
        Dim longSum = a +
            b +
            c
        Dim call1 = Format(value:=1, style:="N2")
        Dim skipped = Mid("abc", , 2)
        Dim addr = AddressOf Run
        Dim neg = -a + +b
        Dim conv = CInt("1") + CDbl(2) + CBool(0)
        Dim lst = New List(Of Integer)(capacity:=10)
        Dim gen = Enumerable.Empty(Of String)()
        Dim me1 = Me.ToString() & MyClass.ToString() & MyBase.ToString()
        Dim root = Global.System.Math.PI
        a += 1 : b -= 1 : c &= "x"
        a *= 2 : a /= 2 : a \= 2 : a ^= 2 : a <<= 1 : a >>= 1
        Call Run()
        Mid(c, 1, 1) = "z"
    End Sub
End Module
