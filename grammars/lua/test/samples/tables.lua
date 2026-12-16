local t = {}
local list = { 1, 2, 3, }
local map = { a = 1; b = 2, ["c d"] = 3, [1 + 1] = 4 }
local nested = {
  inner = { x = 1, y = { z = true } },
  fn = function() return nil end,
  f(),
  ...
}
