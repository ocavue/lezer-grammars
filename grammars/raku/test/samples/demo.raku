#!/usr/bin/env raku
use v6.d;

#| A parser for log lines such as `2026-12-18 WARN disk: 91% full`
grammar LogLine {
    rule  TOP     { <date> <level> <source> ':' <message> }
    token date    { \d ** 4 '-' \d\d '-' \d\d }
    token level   { INFO | WARN | ERROR }
    token source  { <[\w.-]>+ }
    token message { \N+ }
}

class Report {
    has Str $.title is required;
    has Int %!counts;

    method add(Str:D $line --> Report) {
        with LogLine.parse($line) -> $match {
            %!counts{~$match<level>}++;
        }
        self
    }

    multi method gist(Report:D:) {
        my @rows = %!counts.sort(-*.value).map: {
            sprintf '%-5s %3d', .key, .value
        };
        qq:to/END/;
            $.title: { [+] %!counts.values } lines
            @rows.join("\n")
            END
    }
}

my @lines = «"2026-12-18 WARN disk: 91% full" "2026-12-18 INFO web: started"»;
my $report = Report.new(title => 'Today');
$report.add($_) for @lines;
say $report if @lines ≥ 1;
