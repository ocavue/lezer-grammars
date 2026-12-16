namespace Expressions;

class Calculator
{
    void Run(int[] items, string? text, object obj)
    {
        var sum = 1 + 2 * 3 - 4 / 5 % 6;
        var bits = (1 << 3) | (0xFF & ~0b1010) ^ (sum >> 2) >>> 1;
        var logic = !(sum > 3) || sum <= 2 && sum != 0;
        sum += 1; sum -= 1; sum *= 2; sum /= 2; sum %= 3;
        sum <<= 1; sum >>= 1; sum >>>= 1; sum &= 1; sum |= 1; sum ^= 1;
        text ??= "default";
        var length = text?.Length ?? 0;
        var first = items?[0];
        var forced = text!.Length;
        var last = items[^1];
        var slice = items[1..^1];
        var all = items[..];
        var cast = (long)sum + (int)(double)length;
        var conditional = sum > 0 ? "positive" : sum < 0 ? "negative" : "zero";
        var lambda = (int x, int y) => x + y;
        Func<int, int> square = x => x * x;
        Action noop = () => { };
        var typed = int (string s) => s.Length;
        var anon = new { Name = "x", sum };
        var list = new List<int> { 1, 2, 3 };
        var dict = new Dictionary<string, int> { ["a"] = 1, ["b"] = 2 };
        var point = new Point { X = 1, Y = 2 };
        Point target = new(1, 2);
        var array = new[] { 1, 2, 3 };
        int[] collection = [1, 2, .. items];
        var moved = point with { X = 3 };
        var size = sizeof(int) + default(int);
        var name = nameof(Run);
        var wrapped = unchecked(sum + 1);
        var del = delegate (int x) { return x; };
        var isText = obj is string s && s.Length > 0;
        var asText = obj as string;
        var tuple = (Name: "a", Count: 2);
        (sum, length) = (length, sum);
        sum++; --sum;
        var result = await Task.Run(() => sum);
        var memberRef = this.Run;
        var baseCall = base.ToString();
        var aliasName = global::System.String.Empty;
        throw new NotSupportedException(nameof(obj));
    }
}
