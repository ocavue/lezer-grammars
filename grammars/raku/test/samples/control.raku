my @items = 1..3;
if @items > 2 { say 'many' }
elsif @items { say 'some' }
else { say 'none' }
unless @items { exit }
with @items[0] -> $first { say $first } else { say 'empty' }

OUTER: for @items Z @items -> $a, $b {
    next OUTER if $a == $b;
    last unless $a < 5;
}
for ^3 <-> $n { $n++ }
while my $item = @items.shift { .say given $item }
loop (my $i = 0; $i < 3; $i++) { say $i }
repeat { $i-- } while $i > 0;

given 42 {
    when Int { proceed }
    when * > 40 { say 'big' }
    when /4/ { succeed }
    default { say 'other' }
}

my $value = do if $i { 1 } else { 2 };
my @squares = gather for 1..3 { take $_² };
try {
    die 'oops';
    CATCH { default { .message.say } }
}
BEGIN say 'early';
react { whenever Supply.interval(1) { done } }
await start { sleep 1 };
