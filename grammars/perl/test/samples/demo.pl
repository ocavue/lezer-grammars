use strict;
use warnings;

# Count requests by status code.
sub read_counts {
    my %counts;
    while (my $line = <STDIN>) {
        next unless $line =~ /" (\d{3}) /;
        $counts{$1}++;
    }
    return \%counts;
}

my $counts = read_counts();
my $total = 0;
for my $code (keys %$counts) {
    $total += $counts->{$code};
}

for my $code (sort keys %$counts) {
    my $hits = $counts->{$code};
    my $percent = 100 * $hits / $total;
    printf "%s %6d %5.1f%%\n", $code, $hits, $percent;
}
