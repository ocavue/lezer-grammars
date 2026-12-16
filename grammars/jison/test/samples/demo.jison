%lex
digit [0-9]
%%
\s+          /* skip spaces */
{digit}+     return 'INT';
"+"          return '+';
"-"          return '-';
<<EOF>>      return 'END';
/lex

%start sum
%left '+' '-'
%right NEG

%%
sum
  : expr END { return $1; }
  ;

expr
  : INT             { $$ = Number(yytext); }
  | expr '+' expr   { $$ = $1 + $3; }
  | expr '-' expr   { $$ = $1 - $3; }
  | '-' expr %prec NEG { $$ = -$2; }
  ;
