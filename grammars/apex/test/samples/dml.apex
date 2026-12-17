merge accounts[0] accounts[1];
Integer ok = 1;
merge as user choose(accounts) other.items[1];
merge first (flag ? a : b);
merge winner [SELECT Id FROM Account WHERE Id IN :ids];
upsert accounts Account.External__c;
insert as system records;
