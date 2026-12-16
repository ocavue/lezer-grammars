Option Strict On
Option Explicit Off
Option Compare Text
Option Infer On

Imports System
Imports IO = System.IO
Imports <xmlns:ns="http://example.com/ns">

<Assembly: CLSCompliant(True)>

Namespace Global.Company.Product
    Public Module Helpers
        Public Const Version As String = "1.0"
    End Module

    Partial Public NotInheritable Class Widget(Of T As {IComparable, New}, In U, Out V)
        Inherits Base(Of T)
        Implements IDisposable, ICloneable

        Private Shared count As Integer
        Dim a, b As Integer, c As String = "x"
        Private WithEvents timer As Timer
        Public Shared ReadOnly Empty() As Widget(Of T, U, V) = {}
    End Class

    Friend Structure Point
        Public X, Y As Double
    End Structure

    Public Interface IShape
        Inherits IDisposable
        ReadOnly Property Area As Double
        Function Scale(factor As Double) As IShape
        Sub Draw()
        Event Moved As EventHandler
    End Interface

    Public Enum Color As Byte
        Red = 1
        <Obsolete>
        Green
        Blue = Red Or 4
    End Enum

    Public MustInherit Class Shape
        Public MustOverride Function Area() As Double
        Protected Overridable Sub OnDraw()
        End Sub
    End Class

    Public Delegate Function Transform(Of T)(value As T) As T
    Public Delegate Sub Notify(sender As Object)

    Module NativeMethods
        Declare Auto Function MessageBox Lib "user32.dll" Alias "MessageBoxA" (
            hWnd As IntPtr, txt As String, caption As String, type As UInteger) As Integer
        Private Declare Sub Sleep Lib "kernel32" (ms As Integer)
    End Module
End Namespace
