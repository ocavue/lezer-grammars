namespace Patterns;

static class Matcher
{
    static string Classify(object? value) => value switch
    {
        null => "null",
        0 => "zero",
        int i when i < 0 => "negative",
        > 0 and < 10 => "small",
        >= 10 or <= -10 => "large",
        not string => "other",
        string { Length: 0 } => "empty",
        string { Length: > 5 } s => $"long: {s}",
        Point(0, 0) => "origin",
        Point { X: var x, Y: var y } when x == y => "diagonal",
        int[] and [] => "empty array",
        int[] and [1, _, ..] => "starts with one",
        int[] and [.., var last] => $"ends with {last}",
        (int a, int b) => $"pair {a} {b}",
        System.DateTime => "date",
        _ => "unknown",
    };

    static bool Check(object o)
    {
        if (o is not null and string { Length: > 2 } text) return text.Length > 0;
        if (o is int or long) return true;
        if (o is (> 0) and int) return true;
        if (o is Point { X: 1 or 2 }) return true;
        return o is IList<int> { Count: 0 } list && list is [];
    }

    static int Switch(Shape shape)
    {
        switch (shape)
        {
            case Circle { Radius: 0 }:
                return 0;
            case Rectangle r when r.Width == r.Height:
                return 1;
            case null:
                return -1;
        }
        return shape is var any ? 2 : 3;
    }
}
