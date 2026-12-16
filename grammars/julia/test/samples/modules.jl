module Outer

import Base
import Base: show, +
import LinearAlgebra as LA
using Statistics
using DataFrames, CSV
using .Inner: helper
using ..Parent
import Base.Iterators: take as first_n
export foo, bar
public baz

baremodule Bare
end

module Inner
helper() = 1
end

const VERSION = 1
global g = 2

end
