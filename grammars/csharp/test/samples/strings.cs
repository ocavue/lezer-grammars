namespace Strings;

class Texts
{
    const char Letter = 'a';
    const char Quote = '\'';
    const char Unicode = '\u0041';
    const char Hex = '\x41';
    const string Plain = "tab\tnewline\n\"quoted\" \\ \0";
    const string Verbatim = @"C:\path\to\file ""quoted""";
    const string MultiVerbatim = @"line one
line two";
    const string Utf8Name = "bytes";

    void Run(string name, int count, double price)
    {
        var interpolated = $"Hello, {name}! You have {count} items.";
        var formatted = $"{price:C2} and {count,5} and {price,-10:F1}";
        var nested = $"{(count > 1 ? $"{count} items" : "one item")}";
        var braces = $"{{literal}} {name}";
        var verbatimInterpolated = $@"C:\{name}\file";
        var otherOrder = @$"C:\{name}\{count}";
        var raw = """
            A raw string with "quotes" and \backslashes\.
            """;
        var rawSingle = """He said "hi".""";
        var rawInterpolated = $"""Name: {name}, count: {count}""";
        var doubleDollar = $$"""
            {"name": "{{name}}", "count": {{count}} }
            """;
        var utf8 = "bytes"u8;
        var numbers = new object[]
        {
            42, 1_000_000, 0x1F, 0XFF_FF, 0b1010_0101, 0B11,
            42u, 42U, 42L, 42ul, 42UL, 42lu,
            1.5, 1.5f, 1.5F, 1.5d, 1.5m, 1.5M, .5, 1e10, 1.5E-3, 6.02e+23d,
            true, false, null,
        };
    }
}
