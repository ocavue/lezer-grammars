var = { $name }
msg-ref = { hello }
attr-ref = { hello.title }
string = { "string with \" quote and \\ slash" }
escapes = { "\u0041 \U01F600" }
numbers = { 42 } { -3.14 } { 0.5 }
nested = { { "x" } }
fn = { NUMBER($n, minimumFractionDigits: 2, style: "percent") }
fn-empty = { PLATFORM() }
fn-trailing = { DATETIME($date, month: "long",) }
multiline-placeable = {
    $name
}
block-placeable =
    { $first }
{ $second } at column zero
