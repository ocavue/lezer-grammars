TrIgGeR LabelAccounts ON Account (before insert, before update) {
    for (Account item : Trigger.new) {
        item.Name = item.Name?.trim() ?? 'Unknown';
    }
}
