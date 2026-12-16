@bad = constant i32 ?
@one = constant i32 1
@oops = constant i8 )
@two = constant i8 2
define i32 @recover() {
  %x = add i32 1,
  %y = mul i32 3, 4
  ret i32 %y
}
