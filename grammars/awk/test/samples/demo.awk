# Summarize successful requests by endpoint.
BEGIN {
    FS = "\t"
    OFS = ","
    print "endpoint", "requests", "mean_ms"
}

NR == 1 || /^#/ { next }

$3 ~ /^2[0-9][0-9]$/ {
    endpoint = $1 " " $2
    count[endpoint]++
    total[endpoint] += $4
}

function mean(key) {
    return sprintf("%.2f", total[key] / count[key])
}

END {
    for (key in count) {
        print key, count[key], mean(key)
    }
}
