define i32 @copy(i32 %n) {
  call void @llvm.dbg.value(metadata i32 %n, metadata !1, metadata !DIExpression()), !dbg !2
  ret i32 %n
}
