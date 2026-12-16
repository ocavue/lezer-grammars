$sum = 1 + 2 * 3 - 4 / 2 % 3
$range = 1..10
$size = 1kb + 2MB + 0x1F + 1e3 + 1.5d + 10L + .5
$isBig = $size -gt 1gb -and $size -le 2tb
$name -like 'foo*' -or $name -notmatch '^bar'
$text -replace 'a', 'b'
$parts = 'a,b,c' -split ','
$joined = $parts -join ';'
-not $flag
!$flag
$n -band 0xFF -bor 1 -shl 2
'{0} is {1}' -f $name, $age
$x -is [string]
$y = $value -as [int]
[int]'42' + [double]::Parse('1.5')
[System.IO.Path]::Combine($root, 'file.txt')
[Math]::Round(3.14159, 2)
$list.Count
$list.Add(1)
$obj.Property.Nested
$items[0]
$items[-1].Name
$matrix[1][2]
$i++
--$j
$total += 5
$total -= 1
$a, $b = 1, 2
$value ?? 'default'
$result = $ok ? 'yes' : 'no'
$counter = 0; $counter++
$x -eq $null -or $x -ceq 'A' -or $x -ine 'b'
1, 2, 3 -contains 2
$true -xor $false
$obj?.Name
'abc'.ToUpper().Length
(Get-Date).AddDays(-1).ToString('yyyy-MM-dd')
$$; $?; $^; $_
${my var} = 1
$script:count = 0
$global:Config.Debug
