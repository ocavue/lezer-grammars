if x > 0
    println("positive")
elseif x < 0
    println("negative")
else
    println("zero")
end

for i in 1:10
    i == 5 && continue
    i > 8 && break
end

for (k, v) in pairs(d), j = 1:3
    @show k v j
end

for x ∈ xs
    println(x)
end

while n > 0
    n -= 1
end

let a = 1, b = 2
    a + b
end

begin
    x = 1
    y = 2
end

result = try
    risky()
catch err
    @warn "failed" exception=err
    nothing
else
    :ok
finally
    cleanup()
end

try
    error("boom")
catch
end

q = quote
    a + b
end

v = cond ? 1 : 2
w = a ? b : c ? d : e
x = if flag; 1 else 2 end
global counter = 0
local tmp
return
r = try parse(Int, s) catch e nothing end
m = :(module A
    x = 1
end)
module B include("b.jl") end
