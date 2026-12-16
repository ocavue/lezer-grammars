my $n = 5;
do { --$n } while ($n > 0) && ($n % 2);
if ($n == 0) { print "done" }
else { print $n }
for my $i (1..3) { next }
if (1) {} while (0) {}
my %flags = (next => 1, last => 0);
print $flags{next} if ($flags{last});
print $n while ($n--);
COUNT: for (my $i = 0; $i < 2; $i++) { last COUNT }
eval { 1 } while (0);
print 99;
eval { do { 2 } } unless (0);
my $f = sub { 1 } unless (0);
my $h = { next => 1 } if (1);
sub done { 1 } until (1) {}
