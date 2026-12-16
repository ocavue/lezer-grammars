fn classify(x: u8, v: Value) u8 {
    const a = switch (x) {
        0 => 0,
        1, 2, 3 => 1,
        4...9 => |n| n * 2,
        'a'...'z' => blk: {
            break :blk 3;
        },
        else => 9,
    };
    switch (v) {
        .int => |i| log(i),
        .float => |*f| f.* += 1,
        .none => {},
    }
    switch (v) {
        inline else => |payload, tag| {
            _ = payload;
            _ = tag;
        },
    }
    state: switch (x) {
        0 => continue :state 1,
        else => {},
    }
    return a;
}
