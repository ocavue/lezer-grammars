using System.Text.Json;

namespace Shop.Orders;

/// <summary>An order line with a price in cents.</summary>
public record Line(string Sku, int Quantity, long PriceCents);

public sealed class OrderService(IRepository repository, ILogger<OrderService> logger)
{
    private readonly Dictionary<string, Order> _cache = new();

    public required string Region { get; init; }

    [HttpGet("orders/{id}")]
    public async Task<Order?> FindAsync(string id, CancellationToken token = default)
    {
        if (_cache.TryGetValue(id, out var cached))
            return cached;

        var order = await repository.LoadAsync(id, token);
        logger.LogInformation($"Loaded {id} with {order?.Lines.Count ?? 0} lines");
        return order is null ? null : _cache[id] = order;
    }

    public decimal Total(Order order) =>
        order.Lines.Sum(line => line.Quantity * line.PriceCents) / 100m;

    public static string Describe(object value) => value switch
    {
        null => "nothing",
        Order { Lines.Count: 0 } => "empty order",
        Order { Lines: [var first, ..] } => $"starts with {first.Sku}",
        int n and > 0 => $"{n:N0} items",
        _ => value.ToString() ?? "",
    };

    public IEnumerable<string> BigSkus(IEnumerable<Order> orders) =>
        from order in orders
        from line in order.Lines
        where line.PriceCents >= 10_000
        orderby line.Sku
        select line.Sku;
}
