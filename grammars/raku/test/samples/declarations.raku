use Test;
need Test;
class Shapes:ver<1.2>:auth<zef:raku> { }

role Shape[::T, $sides = 4] { method area(--> T) { ... } }
class Square does Shape[Int] is export {
    has Int $.side is rw = 1;
    has $!secret;
    has @.tags handles <push elems>;
    my Int $instances = 0;

    submethod BUILD(:$!side!, :name($label) = 'x') { $instances++ }
    method area(Square:D: --> Int) { $!side ** 2 }
    method !private { self!private; $!secret }
    method other($x) { self.Shape::area }
    method ^meta($) { nextsame }
}

sub greet(Str $who = 'you', *@rest, *%options) is export returns Str { "Hi $who" }
sub typed(Int:D $n where * > 0, \raw, $p? is copy, |c) { }
multi sub fact(0) { 1 }
multi fact(Int $n) { $n * fact($n - 1) }
proto method run(|) {*}
sub infix:<plus>($a, $b) is looser(&infix:<+>) { $a + $b }
my $double = sub ($x) { $x * 2 };
my &add = -> $a, $b = 1 { $a + $b };
my $nested = -> ($first, *@), % (:$key) { $key };
say 3 plus 4;
our sub isn't-it() { :(Int $x, Str --> Bool) }
