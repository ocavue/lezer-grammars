Get-ChildItem -Path C:\Windows -Filter *.dll -Recurse
Get-Process | Where-Object CPU -gt 100 | Sort-Object -Property CPU -Descending
Write-Host "Done" -ForegroundColor Green -NoNewline:$false
git commit -m 'fix: typo' --amend
& $tool --version
& 'C:\Program Files\Tool\tool.exe' /quiet
. .\helpers.ps1
. $PSScriptRoot/common.ps1
Copy-Item a.txt, b.txt -Destination ./backup/
Invoke-Command -ScriptBlock { param($x) $x * 2 } -ArgumentList 21
Get-Content log.txt 2>&1 > out.txt
Remove-Item temp.txt *>$null
cmd /c dir >> listing.txt
icacls.exe C:\data --% /grant Users:(OI)(CI)F
Set-Location ~
New-Item -ItemType Directory `
  -Path ./build `
  -Force
$params = @{ Path = '.'; Recurse = $true }
Get-ChildItem @params
ls | % { $_.Name } | ? { $_ -like '*.ps1' }
7z a archive.zip .\src
Start-Job { Start-Sleep 1 } &
npm test && npm run build || Write-Error 'failed'
Get-Item -Path $env:TEMP\file.txt
Write-Host a, # first
  b,
  c
Write-Host “smart $name”
