nextflow.enable.types = true

record Batch {
    id: String
    lanes: List<Integer>
}

def size(batch: Batch) -> Integer {
    return batch.lanes.size()
}

workflow {
    batches = channel.of(record(id: 'r1', lanes: [1, 2]))
    // Report one size per batch.
        .map { batch -> size(batch) }
    batches.view()
}
