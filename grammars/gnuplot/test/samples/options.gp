w(t)=t+2
plot w(x),w(2*x)
plot x+w(x) w lines, 'd' using ($1):2
flag = "red" ne "blue"
if (name eq "ok") { print name }
plot x+u(x) with points, title(x) title "curve"
plot x with lines linewidth (1+2), x*x
plot x w lines lw (n+1), lw(x)+linewidth(x)
plot [0:1] lw(x), for [i=1:3] linewidth(i*x)
