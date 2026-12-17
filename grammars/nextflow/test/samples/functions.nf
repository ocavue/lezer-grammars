/* Normalize labels. */
def normalize(name) {
    if (!name) {
        return null
    }
    return name.replaceAll(/[^a-z]+/, '_')
}

workflow {
    def options = [limit: 1_000, ratio: 2.5e-3]
    channel.of(1..5).filter { it < options.limit } | view
}
