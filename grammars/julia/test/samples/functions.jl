function add(a, b)
    a + b
end

function greet(name::String="world"; punctuation="!", kwargs...)
    return "Hello, " * name * punctuation
end

function Base.show(io::IO, x::MyType)
    print(io, "MyType(", x.value, ")")
end

function (f::Functor)(x)
    f.scale * x
end

function noop end

f(x) = x + 1
g(x::Int)::Int = 2x
h(x::T, y::T) where {T<:Number} = x * y
identity2(x::T) where T = x
Base.length(s::Stack) = length(s.items)

square = x -> x^2
pair = (a, b) -> a
noargs = () -> nothing
block = x -> begin
    y = x + 1
    y * 2
end

function process(xs::Vector{T}) where T <: AbstractFloat
    total = zero(T)
    for x in xs
        total += x
    end
    total
end

splatted(args...) = sum(args)
splatted(xs...; init=0)
map(+, [1, 2], [3, 4])
foreach(println, 1:3)
open("file.txt", "w") do io
    write(io, "data")
end
sum(x^2 for x in 1:10 if isodd(x))
