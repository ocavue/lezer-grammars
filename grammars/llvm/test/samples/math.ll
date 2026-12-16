declare double @round(double)
define double @scale(double %x) {
  %y = fmul fast double %x, 2.0,
    !scale !0
  %z = call double @round(double %y)
  ret double %z
}
!0 = !{i32 2}
define i32 @sum(i32 %a, i32 %b) {
  %total = add i32 %a,
    %b
  ret i32 %total
}
define i8 @offset(i8 %n) {
  %result = add i8 %n,
    trunc (i32 257 to i8)
  ret i8 %result
}
