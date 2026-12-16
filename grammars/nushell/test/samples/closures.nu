let add = {|x| $x + 1 }
let both = {|a, b| $a + $b }
let typed = {|x: int| $x * 2 }
let none = {|| 42 }

[1 2 3] | each {|x| $x * 2 }
[1 2 3] | reduce --fold 0 {|it, acc| $acc + $it }
ls | where {|f| $f.size > 1kb }
do { print hi }
each { $in + 1 }

let rec = {a: 1, "b c": 2, d: [1 2]}
let nested = {
  name: "nu"
  meta: {stars: 30000, tags: [shell rust]}
}
let empty = {}
let spread = {...$rec, e: 5}
let key = {($name): 1, $"k($i)": 2}
let block = { |row|
  $row.name
}
