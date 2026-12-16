local a = "double \"quoted\" \n\t\\"
local b = 'single \'quoted\''
local c = "\x41\65\u{48}\u{7FFFFFFF}"
local d = "line one\z
           continues here"
local e = "backslash newline \
next line"
local f = [[long
string]]
local g = [==[contains ]] and ]=] inside]==]
local h = [[]]
local i = [=[
]=]
print(a, b, c, d, e, f, g, h, i)
