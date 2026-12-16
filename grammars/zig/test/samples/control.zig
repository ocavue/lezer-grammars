fn control(items: []const u8, opt: ?u8) u32 {
    var total: u32 = 0;
    var i: usize = 0;
    while (i < items.len) : (i += 1) {
        total += items[i];
    }
    while (it.next()) |x| {
        total += x;
    } else {
        total = 0;
    }
    while (true) break;
    for (items) |x| total += x;
    for (items, 0..) |x, idx| {
        _ = idx;
        if (x == 0) continue;
    }
    for (0..10) |_| {}
    inline for (.{ 1, 2 }) |v| total += v;
    outer: for (items) |a| {
        inner: while (true) {
            if (a > 2) break :outer;
            continue :inner;
        }
    }
    const v = blk: {
        if (opt) |o| break :blk o;
        break :blk 0;
    };
    if (opt) |o| {
        total += o;
    } else if (total > 3) {
        total = 3;
    } else {
        total = 1;
    }
    if (opt == null) total = 2 else total = 4;
    const w = if (opt) |o| o else 0;
    const u = opt orelse 5;
    const z = opt.?;
    defer total += 1;
    errdefer |err| log(err);
    errdefer {
        cleanup();
    }
    comptime var n = 0;
    comptime {
        n += 1;
    }
    nosuspend foo();
    _ = .{ v, w, u, z };
    if (items.len == 0) unreachable;
    return total;
}
