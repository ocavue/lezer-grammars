define i32 @increment(i32 %n) {
  %x = add i32 %n, 1
  #dbg_value(i32 %x, !1, !DIExpression(), !2)
  #dbg_label(!3, !2)
  ret i32 %x
}
