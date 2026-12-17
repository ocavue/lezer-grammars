/* Normalize labels. */
def normalize(name) {
    if (!name) {
        return null
    }
    return name.replaceAll(/[^a-z]+/, '_')
}

def twice(
    n: Integer
) { n * 2 }

workflow {
    def answer = { -> 42 }
    def identity = { input: Integer -> input }
    channel.of(1).map { n: Integer -> n + 1 }
    channel.of(2).map {
        n -> twice(n)
    }
    def options = [limit: 1_000, ratio: 2.5e-3]
    channel.of(1..5).filter { it < options.limit } | view
}
