$single = 'It''s a single-quoted string with $notExpanded'
$double = "Hello, $name! Today is $(Get-Date -Format 'dddd')."
$escaped = "Tab:`t NewLine:`n Quote:`" Dollar:`$ Backtick:``"
$doubled = "She said ""hi"""
$env = "Path is $env:PATH and scope $script:value"
$braced = "Value: ${my var}"
$member = "Count: $($list.Count) items"
$dollar = "Costs $ 5 or $"
$multi = "first line
second line"
$here = @"
Name: $name
Total: $($items.Count)
Escaped: `$literal
"@
$literal = @'
No $expansion here
Not even $(this)
'@
$empty = ''
$emptyDouble = ""
$nested = "Outer $("inner $value") end"
