// A line comment.
/// A doc comment with [references].
//// Four slashes is a plain comment.
/* A block comment. */
/** A block doc comment. */
/* Outer /* nested */ still a comment */
/**/
void main() {
  var x = 1 / 2; // trailing
  var y = /* inline */ x;
}
