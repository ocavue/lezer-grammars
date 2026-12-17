Асинх Процедура Обновить()
    Попытка
        Данные = Ждать ПолучитьАсинх();
    Исключение
        ВызватьИсключение "Ошибка";
    КонецПопытки;
КонецПроцедуры

pRoCeDuRe Bind(Source)
    AddHandler Source.Change, OnChange;
    RemoveHandler Source.Change, OnChange;
EndProcedure
