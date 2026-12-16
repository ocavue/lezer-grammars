w(t)=t+2
plot w(x),w(2*x)
plot x+w(x) w lines, 'd' using ($1):2
flag = "red" ne "blue"
if (name eq "ok") { print name }
plot x+u(x) with points, title(x) title "curve"
plot x with lines linewidth (1+2), x*x
plot x w lines lw (n+1), lw(x)+linewidth(x)
plot [0:1] lw(x), for [i=1:3] linewidth(i*x)
linewidth(z)=z+1
plot x with lines lw linewidth(2)
plot x with points ps (1+2) pt (3+1), x*x
plot x with lines lt (2+1) linewidth lw(2)
plot for [i=1:2] for [j=1:3] ps(i*j) with points pointtype pt(j) pointsize (i+1)
