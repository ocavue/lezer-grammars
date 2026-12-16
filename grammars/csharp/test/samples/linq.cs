using System.Linq;

namespace Queries;

static class Report
{
    static void Build(Customer[] customers, Order[] orders)
    {
        var query =
            from c in customers
            join o in orders on c.Id equals o.CustomerId into customerOrders
            let total = customerOrders.Sum(o => o.Amount)
            where total > 1000 && c.Active
            orderby total descending, c.Name ascending
            select new { c.Name, Total = total };

        var groups = from o in orders
                     group o by o.CustomerId into g
                     select (Id: g.Key, Count: g.Count());

        var typed = from Order o in orders select o.Amount;
        var fluent = orders.Where(o => o.Amount > 0).Select(o => o.Id).ToList();

        var from = 1;
        var select = from + 1;
        var where = new[] { from, select };
        int group = where.Length, into = 2, by = 3, join = 4;
    }
}
