scale := (n) => n * 2
data := {key: [0xF, .2, 3e4]}
if data.key[1] >= 10 && true {
    result := scale(data.key[1]) ? 'large' : 'small'
}
loop {
    index++
} until index > 3
