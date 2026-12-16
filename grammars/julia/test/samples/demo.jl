module Shapes

using LinearAlgebra: norm, dot
export Shape, Circle, area

#= Shapes and their areas.
   Nested #= comments =# are fine. =#
abstract type Shape end

"""
    Circle(r)

A circle with radius `r`.
"""
struct Circle{T<:Real} <: Shape
    r::T
end

mutable struct Polygon <: Shape
    points::Vector{Tuple{Float64,Float64}}
end

area(c::Circle) = π * c.r^2

function area(p::Polygon; absolute::Bool=true)
    n = length(p.points)
    s = sum(p.points[i][1] * p.points[mod1(i + 1, n)][2] for i in 1:n)
    return absolute ? abs(s) / 2 : s / 2
end

scale(xs::AbstractVector{T}, k) where {T} = xs .* k

const UNIT = Circle(1.0)

shapes = [UNIT, Circle(2), Polygon([(0.0, 0.0), (1.0, 0.0), (0.0, 1.0)])]
areas = map(shapes) do s
    round(area(s); digits=2)
end

@show areas[end] 2x + 1
println("Total: $(sum(areas)) for $(length(shapes)) shapes")
M = [1 2; 3 4]'
filter(x -> x > 1e-3, areas) |> println

end # module
