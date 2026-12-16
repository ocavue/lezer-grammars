plot x title "rise" at 0.3,0.8, x*x
plot x t "fall" at graph (1./3),graph -0.2 with lines, -x
plot x title "a" at end, y title "b" at beginning
plot 'a' u 1:2:3 w labels offset char 1,graph -0.5, x
plot 'b' with hsteps offset 1, x
plot newhistogram "A" at 5, 'c'
