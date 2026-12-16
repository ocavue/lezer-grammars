%{
const prefix = "id:";
%}
%%
key : NAME { return prefix + normalize($1); };
%%
function normalize(text) { return text.trim(); }
