my @lines = (<<'RAW', <<~"TEXT");
$name
RAW
    Hello!
    TEXT
print @lines;
