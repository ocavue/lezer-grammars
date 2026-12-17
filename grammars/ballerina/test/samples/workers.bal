function total() returns int|error {
    worker left returns int {
        return 20;
    }
    worker right returns int {
        return 22;
    }
    int a = check wait left;
    int b = check wait right;
    return a + b;
}
