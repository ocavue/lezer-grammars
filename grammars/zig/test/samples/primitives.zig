const a: u8 = 1;
const b: i32 = -2;
const c: u7 = 3;
const d: usize = 4;
const e: isize = 5;
const f: bool = true;
const g: f16 = 1.0;
const h: f128 = 2.0;
const i: comptime_int = 6;
const j: comptime_float = 7.0;
const k: c_int = 8;
const l: c_ulonglong = 9;
const m: *anyopaque = undefined;
const n: anyerror!void = {};
const T: type = u0;
fn any(x: anytype) noreturn {
    _ = x;
    unreachable;
}
const not_primitive: u08 = undefined;
const S = struct { type: u8, bool: bool };
const t = s.type;
