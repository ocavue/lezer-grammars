Module Queries
    Sub Run()
        Dim adults = From p In people Where p.Age >= 18 Select p.Name

        Dim grouped = From p In people
                      Group p By city = p.City Into members = Group, Count()
                      Order By Count Descending, city
                      Select city, Count

        Dim joined = From c In customers
                     Join o In orders On c.Id Equals o.CustomerId
                     Let total = o.Amount * 1.1
                     Where total > 100
                     Select c.Name, Total = total

        Dim pairs = From a In xs, b As Integer In ys
                    Distinct
                    Skip 2
                    Take While a < 10

        Dim count = Aggregate n In numbers Where n > 0 Into Count()

        Dim nested = From g In (From x In xs Select x * 2)
                     Group Join y In ys On g Equals y Into matches = Group
                     Select g, matches

        Dim anon = From x In xs Select New With {.X = x, .Y = x * x}
    End Sub
End Module
