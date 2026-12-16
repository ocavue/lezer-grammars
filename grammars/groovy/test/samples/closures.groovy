def add = { a, b -> a + b }
def typed = { String s, int n = 1 -> s * n }
def noArgs = { -> 'constant' }
def implicit = { it * 2 }
def nested = { x ->
    { y -> x + y }
}

[1, 2, 3].each { println it }
[a: 1, b: 2].each { key, value ->
    println "$key=$value"
}
list.inject(0) { acc, n -> acc + n }
list.sort { a, b -> b <=> a }
new File('x.txt').withReader { reader ->
    reader.eachLine { line -> println line }
}
Thread.start {
    sleep 100
}
def result = callable.call()
def curried = add.curry(1)
def composed = add >> { it * 2 }
def memo = { n -> n < 2 ? n : memo(n - 1) + memo(n - 2) }.memoize()
withConfig(debug: true) {
    log 'starting'
}
def callback = { Map<String, Object> event, Closure next -> next(event) }
