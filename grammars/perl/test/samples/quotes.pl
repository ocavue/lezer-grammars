my @days = qw(Mon Tue);
my $raw = q{one {two} three};
my $msg = qq!$days[0]\n!;
my $alt = q|a\|b|;
my $a = q
{#}; print 2;
$a =~ s{a}
{b}g;
my $s = q # note
{#}; print 99;
my $t = q#one# . qq#two#;
my @tags = qw # tags
    # more tags
    (a b);
my $rx = qr # pattern
{a+}i;
$s =~ m#x#;
$s =~ s # search
{a} # replace
{b}g;
$s =~ s{a}#b#g;
$s =~ tr[a] # map
[b];
print 100;
