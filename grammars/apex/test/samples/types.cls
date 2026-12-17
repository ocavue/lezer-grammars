@IsTest
private class Example {
    enum Mode { FAST, SLOW }
    public Integer count { get; private set; }
    @IsTest static void check() {
        // Test a shift next to a comparison
        Integer n = 16 >> 2;
        System.assert(n < 10 && n > 0);
    }
}
