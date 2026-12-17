#!/usr/bin/env nextflow

params.reads = 'reads/*.fastq'

process COUNT_READS {
    tag "$reads.simpleName"
    cpus 1

    input:
    path reads

    output:
    path "*.count", emit: counts

    script:
    """
    awk 'END {print NR / 4}' "$reads" > "${reads.simpleName}.count"
    """
}

workflow {
    files = channel.fromPath(params.reads, checkIfExists: true)
    COUNT_READS(files)
    COUNT_READS.out.counts
        .map { report -> [report.simpleName, report.text.trim()] }
        .view { name, count -> "$name: $count reads" }
}
