w(t)=t+2
plot w(x),w(2*x)
plot x+w(x) w lines, 'd' using ($1):2
flag = "red" ne "blue"
if (name eq "ok") { print name }
plot x+u(x) with points, title(x) title "curve"
