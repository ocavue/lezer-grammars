"hello #{name}!"
"nested #{"inner #{x}"} done"
"multi
line"
"""
heredoc #{value}
  indented "quotes" here
"""
'''
charlist heredoc
'''
~s(sigil #{x} with parens)
~S(raw #{x} \n)
~r/foo|bar/i
~r{a+b}u
~w[one two three]a
~c"charlist"
~D[2024-01-01]
~N[2024-01-01 12:00:00]
~s<angle>
~s|pipe|
~s'single'
~r/a\/b/
~S"""
raw heredoc #{not interpolated}
"""
~H"""
<div>{@name}</div>
"""
<<1, 2, 3>>
<<a::8, rest::binary>>
<<"abc", 0>>
