/* Defaults */
param settings object
var size = settings.?size ?? 1
var more = [for (v, i) in [2, 4]: v + i * size]
var last = more[?^1]
