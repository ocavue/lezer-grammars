@native
local function relay<T, A...>(f: (A...) -> T, ...: A...): T
    return f(...)
end
function Queue:push(x: number)
    self.size += 1
    self[self.size] = x
end
local result = relay<<number, (string)>>(parse, "7")
