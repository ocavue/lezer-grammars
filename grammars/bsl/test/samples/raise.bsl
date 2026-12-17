Try
    Check();
Except
    Raise("Bad", , "E1");
EndTry;
Попытка
    Проверить();
Исключение
    ВызватьИсключение("Сбой", , "E1");
КонецПопытки;
Try
    Retry();
Except
    Raise;
EndTry;
Raise "Message";
Raise ("Prefix" + Detail);
ВызватьИсключение("Ошибка", Категория, "E2", Данные);
