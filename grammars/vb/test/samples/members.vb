Public Class Account
    Implements INotifyPropertyChanged

    Private _balance As Decimal
    Public Property Name As String
    Public Property Tags As New List(Of String) From {"new", "active"}
    Public ReadOnly Property Id As Guid = Guid.NewGuid()

    Public Property Balance() As Decimal
        Get
            Return _balance
        End Get
        Private Set(ByVal value As Decimal)
            _balance = value
        End Set
    End Property

    Default Public ReadOnly Property Item(index As Integer) As String
        Get
            Return Tags(index)
        End Get
    End Property

    Public Event PropertyChanged As PropertyChangedEventHandler _
        Implements INotifyPropertyChanged.PropertyChanged

    Public Event Deposited(amount As Decimal)

    Public Custom Event Closed As EventHandler
        AddHandler(value As EventHandler)
            handlers.Add(value)
        End AddHandler
        RemoveHandler(value As EventHandler)
            handlers.Remove(value)
        End RemoveHandler
        RaiseEvent(sender As Object, e As EventArgs)
            For Each h In handlers
                h.Invoke(sender, e)
            Next
        End RaiseEvent
    End Event

    Private WithEvents tmr As Timer

    Public Sub New()
        MyBase.New()
        AddHandler tmr.Elapsed, AddressOf OnTick
    End Sub

    Public Sub New(name As String, ParamArray values() As Integer)
        Me.New()
        Me.Name = name
    End Sub

    Private Sub OnTick(sender As Object, e As EventArgs) Handles tmr.Elapsed, MyBase.Disposed
        RemoveHandler tmr.Elapsed, AddressOf OnTick
    End Sub

    Public Function TryGet(ByRef result As Integer, Optional ByVal fallback As Integer? = Nothing) As Boolean
        result = If(fallback, 0)
        Return True
    End Function

    Public Async Function LoadAsync() As Task(Of String)
        Dim text = Await File.ReadAllTextAsync("a.txt")
        Return text
    End Function

    Public Iterator Function Numbers() As IEnumerable(Of Integer)
        Yield 1
        Yield 2
    End Function

    Public Shared Operator +(a As Account, b As Account) As Account
        Return New Account With {.Name = a.Name & b.Name}
    End Operator

    Public Shared Widening Operator CType(a As Account) As String
        Return a.Name
    End Operator

    Public Shared Operator Not(a As Account) As Boolean
        Return a Is Nothing
    End Operator

    Protected Overrides Sub Finalize()
        MyBase.Finalize()
    End Sub
End Class
