generate byte flag = inrange(x, .1, 2e+4) & x != .a
replace x = . if x < 0
bysort id (year): generate lag = x[_n-1]
capture noisily summarize x, detail
