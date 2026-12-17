package settings

Debug :: #config(DEBUG, false)
when Debug {
    Level :: 3
} else {
    Level :: 1
}
#assert(size_of(int) >= 4)
