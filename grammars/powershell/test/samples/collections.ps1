$array = @(1, 2, 3)
$empty = @()
$nested = @(
  'one'
  'two'
)
$hash = @{
  Name = 'Server01'
  Port = 8080
  'Content-Type' = 'application/json'
  1 = 'one'
  Tags = @('web', 'prod')
  Nested = @{ Enabled = $true }
}
$inline = @{ a = 1; b = 2 }
$ordered = [ordered]@{ First = 1; Second = 2 }
$obj = [pscustomobject]@{ Id = 1; Name = 'x' }
$hash.Name
$hash['Port']
$hash.Keys | ForEach-Object { $_ }
$array[0..1]
$array[0, 2]
$block = { Get-Date }
$sub = $(Get-Location)
$items = Get-ChildItem | Select-Object -First 5
$typed = [string[]]('a', 'b')
,$single
