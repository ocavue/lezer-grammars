my $name = 'World';
say q:to/END/;
    Plain $name
      END not here
    END
say qq:to 'DONE';
    Hello $name { 1 + 1 } $name.uc()
    DONE
sub show(*@values) { .say for @values }
show(q:to/A/, 'between', qq:to/B/.lines);
    first
    A
    second $name
    B
say Q:to«END»;
raw \n $name
END
say 'after';
