classdef Wrapper
  events
    Changed
  end

  methods
    function obj2 = log(obj1); obj2 = obj1; end
    function r = twice(obj), r = 2 * obj; end
    r = declaredElsewhere(obj)
    function show(obj)
      disp(obj)
    end
  end
end
