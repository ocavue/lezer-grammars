my $n = 5;
do { --$n } while ($n > 0) && ($n % 2);
if ($n == 0) { print "done" }
else { print $n }
