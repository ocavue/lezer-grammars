@bad = constant i32 ?
@one = constant i32 1
@oops = constant i8 )
@two = constant i8 2
define i32 @recover() {
  %x = add i32 1,
  %y = mul i32 3, 4
  ret i32 %y
}
define i32 @unnamed() {
  %x = add i32 1,
  mul i32 3, 4
  ret i32 1
}
define i32 @record() {
  %x = add i32 1,
  #dbg_label(!1, !2)
  ret i32 1
}
