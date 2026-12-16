Imports System.Collections.Generic
Imports System.Linq

Namespace Shop
    ''' <summary>A simple shopping cart.</summary>
    <Serializable>
    Public Class Cart
        Implements IEnumerable(Of Item)

        Private ReadOnly _items As New List(Of Item)
        Public Property Owner As String = "guest"

        Public Event Changed As EventHandler

        Public Sub Add(item As Item, Optional quantity As Integer = 1)
            For i = 1 To quantity
                _items.Add(item)
            Next
            RaiseEvent Changed(Me, EventArgs.Empty)
        End Sub

        Public Function Total() As Decimal
            Dim sum = Aggregate x In _items Into Sum(x.Price)
            If sum > 100D Then
                Return sum * 0.9D ' ten percent off
            ElseIf sum = 0 Then
                Return 0
            End If
            Return sum
        End Function

        Public Function Expensive() As IEnumerable(Of String)
            Return From x In _items
                   Where x.Price >= 50 AndAlso Not x.Name Like "Gift*"
                   Order By x.Price Descending
                   Select $"{x.Name}: {x.Price:C2}"
        End Function

        Public Function GetEnumerator() As IEnumerator(Of Item) _
            Implements IEnumerable(Of Item).GetEnumerator
            Return _items.GetEnumerator()
        End Function
    End Class
End Namespace
