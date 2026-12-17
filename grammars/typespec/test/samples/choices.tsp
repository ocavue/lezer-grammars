enum Level { low: 1, high: 0x10 }
union Event { click: Point, string }
alias Pair = [Level, (A & B)[]];
union Filtered extends Event { active: boolean }
