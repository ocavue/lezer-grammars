if x > 0
  y = 1;
elseif x < 0
  y = -1;
else
  y = 0;
end

if done, return, end

for k = 1:2:n
  if mod(k, 3) == 0, continue; end
  if k > 7
    break
  end
end

for (i = 1:10)
  total = total + i;
end

parfor (i = 1:100, 4)
  out(i) = compute(i);
end

while ~isempty(queue) && count < limit
  [item, queue] = pop(queue);
  count = count + 1;
end

switch lower(method)
  case {'linear', 'nearest'}
    disp('simple')
  case 'cubic'
    disp('smooth')
  otherwise
    error('Unknown method %s', method);
end

try
  data = load('missing.mat');
catch ME
  fprintf('%s\n', ME.message);
  rethrow(ME)
end

try, risky(); catch, end

spmd
  part = labindex * 2;
end

global counter registry
persistent cache

if isempty(cache)
  cache = containers.Map();
endif
