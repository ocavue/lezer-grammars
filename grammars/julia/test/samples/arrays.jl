a = [1, 2, 3]
b = [1 2 3]
m = [1 2; 3 4]
m2 = [
    1 2
    3 4
]
c = [1;; 2]
d = [1 -2]
e = [1 - 2]
f = [a' b']
g = [x for x in xs if x > 0]
h = [(i, j) for i in 1:3, j in 1:3]
gen = (x^2 for x in 1:10)
empty = Int[]
typed = Float64[1, 2, 3]
t = (1, 2, 3)
single = (1,)
nt = (a = 1, b = 2)
nt2 = (; a, b)
first = a[1]
last = a[end]
penultimate = a[end-1]
from = a[begin]
slice = a[2:end]
col = m[:, 1]
range = 1:n
stepped = 1:2:10
x = a[i][j]
dict = Dict("a" => 1, "b" => 2)
p = :key => "value"
ys = [f(x) for x in xs]
nested = [[1, 2], [3, 4]]
curly = {1, 2}
