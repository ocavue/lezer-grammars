[Flags]
enum Mode { READ = 1 << 0, WRITE = 1 << 1 }

struct Point {
    public int x;
    public int y;
}

// Sum a small table.
int sum () {
    int[] data = { 0x10, 07, 42 };
    int result = 0;
    foreach (var @value in data)
        result += @value;
    return result;
}
