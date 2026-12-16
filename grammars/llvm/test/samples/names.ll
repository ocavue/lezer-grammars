define i8 @"add one"(i8 %0) {
1:
  %2 = add i8 %0, 1
  br label %"final step"
"final step":
  ret i8 %2
}
