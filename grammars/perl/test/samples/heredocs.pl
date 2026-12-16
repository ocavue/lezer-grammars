my @lines = (<<'RAW', <<~"TEXT");
$name
RAW
    Hello!
    TEXT
print @lines;
my ($a, $b) = (<<'A<<B', <<~'C');
text
A<<B
  second
  C
print 1;
