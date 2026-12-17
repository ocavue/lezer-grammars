include { ALIGN as RUN_ALIGN; INDEX } from './tools'

workflow MAP {
    take:
    genome
    samples

    main:
    INDEX(genome)
    RUN_ALIGN(samples, INDEX.out)

    emit:
    results = RUN_ALIGN.out.bam
}
