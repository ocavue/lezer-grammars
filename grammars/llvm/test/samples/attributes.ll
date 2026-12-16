@x = constant i32 1,
  align 4
declare i32 @read() "a"="b"
define i32 @one() "a"="b" { ret i32 1 }
attributes #1 = { "a"="b" }
