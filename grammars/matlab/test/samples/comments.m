%% Section one
% A line comment
x = 1; % trailing comment

%{
Block comment
  with several lines
%}

%{
outer
%{
nested
%}
still outer
%}

y = x + ... continuation comment
    2;

%%
%%% not a section header
# Octave comment
#{
Octave block
#}
z = '% inside a string';
