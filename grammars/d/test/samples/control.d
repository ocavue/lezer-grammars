@safe pure int sum(const(int)[] xs) nothrow
in (xs.length > 0)
out (result; result >= 0)
do {
    int n;
    foreach_reverse (i; 0 .. xs.length) {
        if (xs[i] < 0) continue;
        n += xs[i];
    }
    return n;
}
version (Posix) { alias Handle = int; }
else { alias Handle = void*; }

bool absent(int[string] values, string key)
{
    return key !in values && key !is null;
}
