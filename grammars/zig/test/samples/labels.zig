fn labels() u8 {
    const a = @"x": {
        break :@"x" 1;
    };
    outer: while (true) {
        break :outer;
    }
    @"loop": for (0..3) |_| {
        continue :@"loop";
    }
    return a;
}
