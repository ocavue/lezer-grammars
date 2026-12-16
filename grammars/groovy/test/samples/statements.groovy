outer:
for (int i = 0; i < 10; i++) {
    for (j in 0..<i) {
        if (j == 3) continue outer
        if (j > 5) break outer
    }
}

for (String s : ['a', 'b']) println s
for (def entry in map) { println entry.key }
for (;;) { break }

while (running) {
    running = step()
}

do {
    count--
} while (count > 0)

if (x > 0) {
    println 'positive'
} else if (x < 0) {
    println 'negative'
}
else {
    println 'zero'
}

switch (value) {
    case 1:
        println 'one'
        break
    case 'a'..'z':
    case ~/\d+/:
        println 'matched'
        break
    case [4, 5, 6]:
    case Integer:
        println 'number'
        break
    default:
        println 'other'
}

def kind = switch (value) {
    case 1, 2 -> 'small'
    case 3 -> {
        'medium'
    }
    default -> 'large'
}

try {
    risky()
} catch (IOException | IllegalStateException e) {
    log.error 'failed', e
} catch (e) {
    throw new RuntimeException(e)
} finally {
    cleanup()
}

try (def reader = new FileReader('a.txt')) {
    reader.read()
}

synchronized (lock) {
    shared++
}

assert x
assert x == 1 : "x should be 1 but was $x"
assert list, 'list must not be empty'

return
def arm = switch (value) {
    case 1 -> { yield 2 } default -> 3
}
