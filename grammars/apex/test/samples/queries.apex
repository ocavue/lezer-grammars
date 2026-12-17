String needle = 'a]b';
List<List<SObject>> hits = [FIND :needle IN ALL FIELDS RETURNING Account(Id, Name), Contact(Id)];
Account first = [sElEcT Id, (SELECT Id FROM Contacts) FROM Account WHERE Name = :needle LIMIT 1][0];
