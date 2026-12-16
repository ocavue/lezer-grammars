%lex
%%
x if (yytext) { return 'X'; }
y if (yytext) { if (yy) { return 'Y'; } }
%%
const $state = 1;
/lex
%%
r:X {
  outer: while (yy) { break outer; }
  label: foo();
  other: value;
  return $1;
} | Y;
