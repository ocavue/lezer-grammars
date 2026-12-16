%%
item : ID[name] { $$ = { name: $name, span: @1 }; }
     | EMPTY {{ $$ = "}"; }}
     | OTHER %{ $$ = null; %}
     | VALUE -> $1.value
     ;
