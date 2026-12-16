let x = 5
mut y: int = 0
const NAME = "nu"
let files = ls | length

if $x > 3 {
  print "big"
} else if $x == 3 {
  print "three"
} else {
  print "small"
}

let label = if $x mod 2 == 0 { "even" } else { "odd" }

match $x {
  1 => "one",
  2 | 3 => "few"
  4..10 => "many"
  $n if $n < 0 => "negative"
  [$a, $b] => $a
  {name: $n} => $n
  null => "none"
  _ => { "other" }
}

for item in [1 2 3] {
  if $item == 2 { continue }
  print $item
}

while $y < 10 {
  $y += 1
}

loop {
  if $y > 20 { break }
  $y = $y + 1
}

def check [] {
  return 1
}

try {
  error make {msg: "boom"}
} catch {|e|
  print $e.msg
} finally {
  print done
}

try { risky } catch { print failed }

if true { } else { }
do { }
ls | each { }
let nothing_here = {}
