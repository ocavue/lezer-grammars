const Point = struct {
    x: f32,
    y: f32 = 0,

    pub fn len(self: Point) f32 {
        return @sqrt(self.x * self.x + self.y * self.y);
    }
};

const Flags = packed struct(u8) {
    a: bool,
    b: bool,
    rest: u6 = 0,
};

const Header = extern struct {
    magic: [4]u8,
    size: u32 align(4),
};

const Color = enum {
    red,
    green,
    blue = 4,
    _,

    pub fn isRed(c: Color) bool {
        return c == .red;
    }
};

const Value = union(enum) {
    int: i64,
    float: f64,
    none,
};

const Tagged = union(Tag) { a: u8, b: void };
const Bare = union { a: u8, b: u16 };
const Handle = opaque {};
const Pair = struct { u32, []const u8 };

const Generic = struct {
    comptime size: usize = 4,
    usingnamespace Mixin;
    var counter: u32 = 0;
    threadlocal var local: u8 = 0;
    test "inside" {}
    comptime {
        _ = Point;
    }
};

fn List(comptime T: type) type {
    return struct {
        items: []T,
        const Self = @This();
    };
}

const p = Point{ .x = 1, .y = 2 };
const q: Point = .{ .x = 3 };
const t = .{ 1, "two", 3.0 };
const e = Color.red;
const err = error.Broken;
