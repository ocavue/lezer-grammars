pub fn add(a: i32, b: i32) i32 {
    return a + b;
}

fn generic(comptime T: type, value: T) T {
    return value;
}

fn any(x: anytype) @TypeOf(x) {
    return x;
}

export fn exported(x: c_int) c_int {
    return x;
}

extern "c" fn printf(format: [*:0]const u8, ...) c_int;
extern fn abort() noreturn;

pub inline fn fast() void {}
noinline fn slow() void {}

fn aligned() align(16) void {}
fn conv() callconv(.C) void {}
fn alias(noalias dst: [*]u8, noalias src: [*]const u8) void {
    _ = dst;
    _ = src;
}

fn mayFail(n: u8) !u8 {
    if (n == 0) return error.Zero;
    return n;
}

fn named(n: u8) MyError!u8 {
    const x = try mayFail(n);
    const y = mayFail(n) catch 0;
    const z = mayFail(n) catch |e| switch (e) {
        error.Zero => 1,
    };
    return x + y + z;
}

const callback: *const fn (u8) void = handler;
const result = add(1, 2);
const chained = obj.method().field.*.other.?;
const sliced = buf[1..4];
const open = buf[2..];
const sentinel = buf[0..n :0];
const idx = arr[i + 1];
