version 18
clear all
sysuse auto, clear

* Compare mileage by origin
drop if missing(mpg, weight)
generate double tons = weight / 2000
label variable tons "Weight in tons"

foreach group in 0 1 {
    quietly summarize mpg if foreign == `group'
    local avg = r(mean)
    display "Group `group': " %6.2f `avg'
}

regress mpg c.tons##i.foreign, ///
    vce(robust)
predict fitted, xb
generate gap = mpg - fitted

preserve
collapse (mean) mpg fitted (sd) gap, by(foreign)
list, noobs
restore
