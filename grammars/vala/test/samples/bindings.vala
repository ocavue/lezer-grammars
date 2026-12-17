/** Select an entry. */
delegate bool Filter (string name);

string? first (string[] names, Filter accept) {
#if DEBUG
    print ("Searching\n");
#endif
    foreach (var name in names) {
        if (accept (name)) return name;
    }
    return null;
}
