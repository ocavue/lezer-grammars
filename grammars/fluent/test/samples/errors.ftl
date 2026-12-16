broken value without equals
ok-1 = One
-term-without-value =
ok-2 = Two
bad-select = { $n ->
    [one] One
}
ok-3 = Three
#nospace comment
ok-4 = Four
*junk = x
ok-5 = Five
unclosed = { "string
ok-6 = Six
unclosed-in-placeable = { "abc }
ok-7 = Seven
unclosed-argument = { NUMBER($x, style: "percent }
ok-8 = Eight
lowercase-function = { number($n) }
ok-9 = Nine
positional-after-named = { NUMBER(style: "percent", $x) }
ok-10 = Ten
variant-on-same-line = { $x -> *[a] b }
ok-11 = Eleven
close-on-variant-line = { $x ->
   *[a] b }
ok-12 = Twelve
