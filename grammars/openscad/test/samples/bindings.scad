2wide=3; cube(2wide);
for(i=[1:2]) cube(i);
let(s=2) square(s);
for (x = [0:2], y = [1:3]) translate([x,y]) cube(size = 2wide);
let ($fn = 12, r = 3) circle(r = r);
a = f(width = 2wide);
