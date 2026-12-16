const text =
    \\first line
    \\  "quoted" and \n stays raw
    \\
    \\last line
;

const html = std.fmt.comptimePrint(
    \\<p>{s}</p>
, .{"hi"});

const greeting = "Hello, " ++ "world";
const path = "C:\\Users\\zig";
const unicode = "\u{1F44B} \x7f";
