my $path = 'src/main';
my $part = qr{[a-z]{2,}}i;
$path =~ s{^src/}[lib/]g;
$path =~ tr/a-z/A-Z/;
my @parts = split /\//, $path;
print $path if $path !~ m!tmp!;
my $n = 12 / 3 / 2;
$n //= 1;
