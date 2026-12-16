# line comment
/* block
   comment */
{
  a = 1; # trailing
  /* inline */ b = /* inside */ 2;
  c = "# not a comment";
  d = ''/* not a comment */'';
}
