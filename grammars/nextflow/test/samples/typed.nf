nextflow.enable.types = true

params {
    count: Integer = 3
}

process DOUBLE {
    input:
    n: Integer
    output:
    result
    exec:
    result = n * 2
}

workflow {
    DOUBLE(params.count).view()
}
