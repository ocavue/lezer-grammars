@time f(x)
@show(x)
@m x y
@assert x == 1 "x must be one"
@inbounds for i in 1:n
    s += a[i]
end
@. y = a * x + b
@test isapprox(1.0, 1.0 + 1e-10)
@testset "group" begin
    @test true
end
Base.@inline g(x) = x
@doc "Docs for f" f
@doc """
Long docs.
""" g

"Docstring for h"
h(x) = x

"""
    k(x)

Long docstring.
"""
function k(x)
    x
end

macro twice(ex)
    return quote
        $(esc(ex))
        $(esc(ex))
    end
end

macro sayhello(name)
    :(println("Hello, ", $name))
end

@sprintf("%d", 3)
@__DIR__
@views a[1:2] .= 0
