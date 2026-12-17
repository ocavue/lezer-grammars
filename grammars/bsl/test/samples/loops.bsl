For Index = 1 To 10 Do
    While Ready And Not Stopped Do
        Items[Index].Count = Items[Index].Count + 1;
        Break;
    EndDo;
EndDo;
