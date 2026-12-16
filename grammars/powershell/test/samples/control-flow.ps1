if ($x -gt 10) {
  'big'
} elseif ($x -gt 5) {
  'medium'
}
else {
  'small'
}

while ($i -lt 10) { $i++ }

do {
  $line = Read-Host
} while ($line -ne 'quit')

do { $n-- } until ($n -le 0)

for ($i = 0; $i -lt 10; $i++) {
  if ($i % 2) { continue }
  Write-Output $i
}

foreach ($file in Get-ChildItem *.txt) {
  $file.Name
}

:outer foreach ($row in $rows) {
  foreach ($cell in $row) {
    if (-not $cell) { break outer }
  }
}

switch -Regex ($value) {
  '^\d+$' { 'number'; break }
  'abc' { 'letters' }
  { $_ -is [string] } { 'string' }
  default { 'other' }
}

switch ($color) {
  red { 1 }
  green { 2 }
}

try {
  Get-Item missing.txt -ErrorAction Stop
}
catch [System.IO.FileNotFoundException], [System.Management.Automation.ItemNotFoundException] {
  Write-Warning $_.Exception.Message
}
catch {
  throw
}
finally {
  Pop-Location
}

trap [System.Exception] {
  Write-Error $_
  continue
}

return $result
exit 1
throw "Something failed"
return $global:Result = 1
