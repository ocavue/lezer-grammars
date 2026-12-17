const MASK := 0b1010 | 0xF0
const SCALE := 1_000.5e-2
var data = {
	low = MASK & 3,
	high = MASK >> 4,
}
var factor = SCALE if MASK != 0 else 1.0
