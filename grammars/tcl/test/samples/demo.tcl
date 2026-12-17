# Count visits by route.
set visits {
    /news /home /home
    /help /home /news
}

proc tally {routes} {
    set counts {}
    foreach route $routes {
        dict incr counts $route
    }
    return $counts
}

set totals [tally $visits]
set routes [lsort [dict keys $totals]]
puts [format "%-12s %5s" Route Hits]
foreach route $routes {
    set hits [dict get $totals $route]
    puts [format "%-12s %5d" $route $hits]
}
puts "Total: [llength $visits]"
