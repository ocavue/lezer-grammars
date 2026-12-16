declare double @round(double)
define double @scale(double %x) {
  %y = fmul fast double %x, 2.0,
    !scale !0
  %z = call double @round(double %y)
  ret double %z
}
!0 = !{i32 2}
