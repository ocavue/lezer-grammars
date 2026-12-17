string describe (string name) {
    var raw = """one
"two" """;
    unichar mark = '✓';
    double rate = 1.25e-2;
    var pattern = /a\/b/i;
    return @"$name $(raw.strip ()) $(mark) $(rate) $(pattern.match (name))";
}
