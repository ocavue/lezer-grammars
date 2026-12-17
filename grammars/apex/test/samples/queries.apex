String needle = 'a]b';
List<List<SObject>> hits = [FIND :needle IN ALL FIELDS RETURNING Account(Id, Name), Contact(Id)];
Account first = [sElEcT Id, (SELECT Id FROM Contacts) FROM Account WHERE Name = :needle LIMIT 1][0];
Account a = [SELECT Id FROM Account WHERE CreatedDate >= 2024-01-01T00:00:00Z LIMIT 1];
List<Contact> recent = [SELECT Id FROM Contact WHERE CreatedDate >= 2024-01-01T00:00:00.123+05:30 AND AccountId = :a.Id];
List<Task> tasks = [SELECT Id FROM Task WHERE ActivityDate = 2024-02-29];
List<Task> upcoming = [SELECT Id FROM Task WHERE ActivityDate = NEXT_N_DAYS:7 AND OwnerId = :ids[0]];
