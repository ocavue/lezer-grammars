Module Literals
    Sub Run()
        Dim s1 = "plain"
        Dim s2 = "a ""quoted"" b"
        Dim s3 = ""
        Dim ch = "a"c
        Dim quote = """"c
        Dim i1 = $"x {y} and {z:N2} and {{braces}}"
        Dim i2 = $"nested {If(a, "t", "f")} {w,10} {v,-5:F1}"
        Dim d1 = #1/1/2020#
        Dim d2 = #2020-12-31 11:30:00 PM#
        Dim d3 = #8:30 AM#
        Dim n1 = 42
        Dim n2 = &HFF
        Dim n3 = &B1010_1010
        Dim n4 = &O777
        Dim n5 = 1_000_000
        Dim n6 = 1D
        Dim n7 = 1.5F
        Dim n8 = 3.14R
        Dim n9 = 2.5E-3
        Dim n10 = 10L + 5S + 7UI + 8UL + 9US + 1I
        Dim n11 = &HFFFFUS
        Dim n12 = .5
        Dim n13 = 1@ + 2! + 3# + 4% + 5&
        Dim b1 = True, b2 = False
        Dim nothing1 = Nothing
        Dim name$ = "typed"
        Dim count% = 1
        Dim [Class] = 1
        Dim [Integer] As Integer = [Class]
    End Sub
End Module
