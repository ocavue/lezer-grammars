function main
% Functions in this file have no closing end.
x = helper(3);
if x > 2
  disp(x)
end

function y = helper(x)
y = x .^ 2;
for i = 1:3
  y = y + i;
end

function other
disp('last one')
