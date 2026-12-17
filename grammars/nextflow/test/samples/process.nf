process PACK {
    memory 2.GB
    publishDir 'archive', mode: 'copy'
    input:
    tuple val(id), path(data)
    output:
    tuple val(id), path("*.gz")
    when:
    id != null
    script:
    "gzip -c $data > ${id}.gz"
    stub:
    "touch ${id}.gz"
}
