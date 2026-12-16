# Compare readings with a linear calibration
$Readings << END
0 0.3
1 1.9
2 4.2
3 6.0
4 8.4
END

gain = 2.0
offset = 0.2
model(x) = gain*x + offset

set title "Sensor calibration"
set xlabel "Input (V)"
set ylabel "Output (V)"
set xrange [0:4]
set grid
set key left top

plot $Readings using 1:2 with points title "Measured", \
     model(x) with lines lw 2 title "Expected"
