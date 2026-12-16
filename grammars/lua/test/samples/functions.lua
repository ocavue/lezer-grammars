function f() end
function a.b.c:d(x, y, ...) return ... end
local function g(...)
  local args = { ... }
  return select("#", ...)
end
local h = function(a) return a end
print "hello"
print [[long]]
require "module"
setmetatable {} (mt)
obj:method { key = "value" }
obj:method "str"
f()()
f{}.x = 1
f"a""b"
