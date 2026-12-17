my $count = 1;
my Int @list[3] = 1, 2, 3;
my (Str $first, %rest) = 'a', {};
my \answer = 42;
constant LIMIT = 10;
our $*DYNAMIC = $?FILE;
state %seen;
say $_, $/, $!, $0 given 'x';
say @list[0], %rest<key>, %rest{'key'}, %rest«$first»;
say $<name>, @*ARGS, %*ENV<HOME>;
say &infix:<+>(1, 2), &[+](3, 4);
my &add = { $^left + $^right + $:named };
sub anonymous($, @, $?) { }
say @$count, $(1, 2), @(1), %(a => 1);
say Foo::<$bar>, $Foo::bar, ::('Dynamic');
enum Level <Low High>;
subset Even of Int where { $_ %% 2 };
