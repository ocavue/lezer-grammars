namespace Statements;

class Examples
{
    IEnumerable<int> Numbers(int[] values)
    {
        int total = 0, count;
        var (first, second) = (1, 2);
        const int Limit = 10;

        for (var i = 0; i < values.Length; i++)
        {
            if (values[i] < 0) continue;
            else if (values[i] > Limit) break;
            total += values[i];
        }

        foreach (var value in values) yield return value;
        foreach ((int x, int y) in new[] { (1, 2) }) total += x + y;

        while (total > 100) total /= 2;
        do { total++; } while (total < 5);

        switch (total)
        {
            case 0:
            case 1 or 2:
                count = 1;
                goto case 3;
            case 3 when first > 0:
                count = 2;
                break;
            case int n when n > 100:
                goto default;
            default:
                count = 3;
                break;
        }

        try
        {
            checked { total *= 2; }
        }
        catch (OverflowException ex) when (ex.Message.Length > 0)
        {
            throw new InvalidOperationException("overflow", ex);
        }
        catch
        {
            throw;
        }
        finally
        {
            count = 0;
        }

        lock (values) { total--; }
        using (var stream = new MemoryStream()) { }
        using var reader = new StringReader("text");
        await using var handle = Open();
        unsafe
        {
            fixed (int* p = values) { *p = 1; }
            int* stack = stackalloc int[4];
        }

        int Local(int x) => x + total;
        static async Task<int> LocalAsync() { await Task.Yield(); return 1; }

        label:
        if (count > 0) goto label;
        yield break;
    }
}
