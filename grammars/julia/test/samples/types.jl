abstract type Animal end
abstract type Pet <: Animal end
primitive type Int24 <: Signed 24 end

struct Point{T<:Real}
    x::T
    y::T
end

mutable struct Counter
    count::Int
    Counter() = new(0)
end

struct Wrapper{T} <: AbstractVector{T}
    data::Vector{T}
end

Base.@kwdef struct Options
    verbose::Bool = false
    level::Int = 1
end

const IntOrNothing = Union{Int,Nothing}
const Matrix3{T} = Array{T,3}

x::Int = 3
y = convert(Float64, x)::Float64
Int <: Number
Vector{Int} <: AbstractVector
T >: Int
isa(x, Int)
x isa Integer
Dict{String,Vector{Int}}()
NamedTuple{(:a, :b),Tuple{Int,Int}}
f(::Type{T}) where {T} = T
g(::Nothing) = 0
