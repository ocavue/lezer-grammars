%Pair = type { i32, [2 x i8] }
@zero = constant %Pair zeroinitializer
@packed = constant <{ i8, i8 }> <{ i8 1, i8 2 }>
@two = constant <2 x i16> <i16 2, i16 2>
define %Pair @identity(%Pair %value) {
  ret %Pair %value
}
