sizes: [0, 1_024, 2.5Mi, 42K, 1e-3, .75, 0b101, 0o755, 0xFF]
limit: >=0 & <=100 | *50
value: -(4 + 5) / 2
ok: value != 0 && !false || true
bad: _|_
floats: [1., 1.e2]
open: 1...
