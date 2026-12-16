using System;
using System.Threading.Tasks;

var name = args.Length > 0 ? args[0] : "world";
Console.WriteLine($"Hello, {name}!");

var record = await Fetch(3);
dynamic value = record;
var var = 1;
int nameof = 2;
var async = var + nameof;
var get = 1; var set = 2; var value2 = get + set;
var with = record with { Id = 9 };
var await2 = 0;

foreach (var item in Enumerable.Range(0, 3))
{
    Console.WriteLine(item);
}

static async Task<Data> Fetch(int id)
{
    await Task.Delay(10);
    return new Data(id);
}

record Data(int Id);
