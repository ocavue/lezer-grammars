%options token-stack
%parse-param context
%token NAME
%nonassoc '='
%%
test : NAME '=' NAME | /* empty */ ;
