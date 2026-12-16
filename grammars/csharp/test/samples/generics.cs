using System.Collections.Generic;

namespace Generics;

public class Cache<TKey, TValue> : IDisposable
    where TKey : notnull, IEquatable<TKey>
    where TValue : class, new()
{
    private readonly Dictionary<TKey, List<TValue>> _items = new();

    public TValue Get(TKey key) => _items.TryGetValue(key, out var list) ? list[0] : new TValue();

    public TResult Map<TResult>(Func<TValue, TResult> map) where TResult : struct
    {
        return map(default!);
    }

    public void Dispose() { }
}

public interface IConverter<in TIn, out TOut>
{
    TOut Convert(TIn input);
}

public static class Usage
{
    public static void Run(int a, int b, int c)
    {
        var map = new Dictionary<string, List<int?>>();
        List<(int Id, string Name)> pairs = [];
        Func<int, Task<bool>> check = async x => await Task.FromResult(x > 0);
        var size = Unsafe.SizeOf<long>();
        var empty = Array.Empty<string>();
        var type = typeof(Dictionary<,>);
        var name = nameof(List<int>.Count);
        bool less = a < b;
        bool both = a < b && b > c;
        var call = Max<int>(a, b);
        int[][] jagged = new int[3][];
        int[,] grid = new int[2, 2];
        IEnumerable<KeyValuePair<string, int>>? maybe = null;
    }

    static T Max<T>(T x, T y) where T : IComparable<T> => x.CompareTo(y) > 0 ? x : y;
}
