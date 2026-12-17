#If Client And Not WebClient Then
&AtClient
&Before("Refresh")
Procedure BeforeRefresh()
    Notify("Updated");
EndProcedure
#EndIf
#Если Сервер Тогда
&НаСервере
Процедура Проверить()
КонецПроцедуры
#КонецЕсли
