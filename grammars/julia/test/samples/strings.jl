s = "plain string"
t = "escape \" and \n and \$ and \\"
u = "Hello, $name! You are $(age + 1) years old."
v = """
    Triple quoted with "quotes" inside
    and $(interpolation) too.
    """
c1 = 'a'
c2 = '\n'
c3 = '\''
c4 = '∀'
c5 = '\u2200'
At = A'
xt = x' * y'
z = (a + b)'
w = [1 2]'
v2 = xs[1]'
cmd = `ls -la $dir`
run(`echo $(name)`)
re = r"^\d+$"i
bs = b"bytes"
rw = raw"C:\path\$x"
h = html"<b>bold</b>"
doc = md"""
# Title

Some *markdown*.
"""
version = v"1.10.0"
cmd2 = raw`echo hi`
empty = ""
dollar = "\$"
nested = "outer $(f("inner $(x)")) end"
sym = :symbol
syms = [:a, :b, :c]
quoted = :(a + b)
op = :+
