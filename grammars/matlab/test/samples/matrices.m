A = [1 2 3; 4 5 6];
B = [1, 2, 3
     4, 5, 6];
C = {1, 'a'; [1 2], {}};
empty = [];
twoElements = [a -b];
oneElement = [a - b];
alsoOne = [a -  b];
transposed = [a' b'];
callThenGroup = [f (1)];
indexed = [f(1) c{2}];
continued = [1, 2, ...
             3, 4];
spaced = [1 2 ... first row
          3 4];
nested = [[1 2]; [3 4]];
cells = {@sin, @(x) x.^2, "text"};
mixed = [x.' y.'];
last = a(end);
secondLast = a(end-1, :);
lastCell = c{end};
range = v(2:end);
all = m(:);
logical = [a ~= b, ~c];
signs = [+1 -1 +x];
numbersAndDots = [1 .5 -.25];
