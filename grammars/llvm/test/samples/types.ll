%Pair = type { i32, [2 x i8] }
@zero = constant %Pair zeroinitializer
@packed = constant <{ i8, i8 }> <{ i8 1, i8 2 }>
@two = constant <2 x i16> <i16 2, i16 2>
define %Pair @identity(%Pair %value) {
  ret %Pair %value
}
%T = type { i32 }
%U = type { %T, [2 x %T] }
declare %T @g(%T)
define %T @wrap(%T %T) {
  %x = call %T @g(%T %T)
  ret %T %x
}
