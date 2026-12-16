//! A small inventory module.
const std = @import("std");

/// An item kept in stock.
pub const Item = struct {
    name: []const u8,
    count: u32 = 0,
    kind: Kind,

    pub const Kind = enum(u8) { tool, food, other };

    pub fn isEmpty(self: Item) bool {
        return self.count == 0;
    }
};

pub const Error = error{ OutOfStock, NotFound };

pub fn take(items: []Item, name: []const u8) Error!*Item {
    for (items) |*item| {
        if (!std.mem.eql(u8, item.name, name)) continue;
        if (item.isEmpty()) return error.OutOfStock;
        item.count -= 1;
        return item;
    }
    return error.NotFound;
}

pub fn main() !void {
    var items = [_]Item{
        .{ .name = "hammer", .count = 2, .kind = .tool },
        .{ .name = "apple", .kind = .food },
    };
    const item = take(&items, "apple") catch |err| {
        std.debug.print("failed: {s}\n", .{@errorName(err)});
        return;
    };
    std.debug.print("{s} left: {d}\n", .{ item.name, item.count });
}

test "take an item" {
    var items = [_]Item{.{ .name = "saw", .count = 1, .kind = .tool }};
    _ = try take(&items, "saw");
    try std.testing.expectError(error.OutOfStock, take(&items, "saw"));
}
