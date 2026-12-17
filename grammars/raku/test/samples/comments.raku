# A line comment
say 1; # after code
say #`(embedded (nested) comment) 2;
say #`[[
  many lines ]
]] 3;
#| Documents the next routine
sub documented { } #= Documents the previous routine
#|{ A block
    of documentation }
class Documented { }

=begin pod
=head1 Title

    =begin code
    say 'not code';
    =end pod
    =end code
=end pod

say 'code';

=for comment
One paragraph
of Pod.

=config head2 :numbered
say 'after config';

=head2 Short form
say 'still Pod';

say [1, 2]\
    .elems;
=finish
Everything after this is data: " ' {
