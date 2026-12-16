function [total, count] = accumulate(values, weights)
  total = 0;
  count = 0;
  for k = 1:numel(values)
    total = total + scale(values(k), weights(k));
    count = count + 1;
  end

  function out = scale(v, w)
    out = v * w;
  end
end

function show
  disp('no arguments, no outputs')
end

function [a b] = swap(b, a)
end

function varargout = spread(varargin)
  [varargout{1:nargout}] = varargin{:};
end

function ignoreFirst(~, x)
  [~, idx] = max(x);
  disp(idx)
end

function r = validated(x, n, opts)
  arguments
    x (1,1) double {mustBePositive} = 1
    n (1,:) {mustBeInteger, mustBeNonnegative}
    opts.Mode (1,1) string {mustBeMember(opts.Mode, ["fast" "slow"])} = "fast"
  end
  arguments (Output)
    r double
  end
  r = x * sum(n);
end

function f, disp(1), end
