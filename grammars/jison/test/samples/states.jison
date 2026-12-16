%lex
%x STR
%%
\"           this.begin('STR');
<STR>[^"]+   { return 'TEXT'; }
<STR>\"      this.popState();
/lex
%%
value : TEXT ;
