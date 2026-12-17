public with sharing class ContactDirectory {
    private final Set<Id> accountIds;

    public ContactDirectory(Set<Id> ids) {
        accountIds = ids;
    }

    public Map<Id, List<Contact>> byAccount() {
        Map<Id, List<Contact>> groups = new Map<Id, List<Contact>>();
        for (Contact person : [
            SELECT Id, Name, AccountId
            FROM Contact
            WHERE AccountId IN :accountIds
            ORDER BY Name
        ]) {
            if (!groups.containsKey(person.AccountId)) {
                groups.put(person.AccountId, new List<Contact>());
            }
            groups.get(person.AccountId).add(person);
        }
        return groups;
    }
}
