Var LastItem Export;
Function FindItem(Val Items, Key = Undefined) Export
    For Each Item In Items Do
        If Item.Key = Key Then
            Return Item;
        ElsIf Key = Null Then
            Break;
        Else
            Continue;
        EndIf;
    EndDo;
    Return Undefined
EndFunction
