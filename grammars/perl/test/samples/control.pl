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
