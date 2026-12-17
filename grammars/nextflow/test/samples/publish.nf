workflow {
    main:
    reports = channel.fromPath('reports/*.tsv')

    publish:
    tables = reports
}

output {
    tables {
        path 'summary'
    }
}
