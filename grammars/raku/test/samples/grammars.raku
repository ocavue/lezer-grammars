grammar Calculator {
    token TOP { <sum> }
    rule sum { <product>+ %% [ $<op>=<[+-]> ] }
    rule product { <value> * %% '*' } # a product
    proto token value { * }
    token value:sym<number> { '-'? \d+ [ '.' \d+ ]? }
    token value:sym<parens> { '(' ~ ')' <sum> }
    regex quoted($quote = '"') { $quote ~ $quote [ <-["\\]> | \\ . ]* }
    token comment:sym<#> { '#' \N* }
}

class Actions {
    method TOP($/) { make $<sum>.made }
    method value:sym<number>($/) { make +$/ }
}

say Calculator.parse('1 + 2 * 3', actions => Actions.new).made;
