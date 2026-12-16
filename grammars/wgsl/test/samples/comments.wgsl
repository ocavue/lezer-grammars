// Line comment
/* Block comment */
/* Outer /* nested */ still a comment */
/*
  Multi-line
  /* nested
     /* twice */ */
*/
fn f() { // trailing
  let x = 1 /* inline */ + 2;
  let t = vec2</* type */ f32>(1.0);
}
