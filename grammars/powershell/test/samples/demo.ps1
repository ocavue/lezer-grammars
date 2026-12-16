<#
.SYNOPSIS
  Reports large files in a folder.
#>
using namespace System.IO

function Get-LargeFile {
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)]
    [string]$Path,

    [long]$MinSize = 10MB
  )

  $files = Get-ChildItem -Path $Path -File -Recurse |
    Where-Object { $_.Length -ge $MinSize } |
    Sort-Object Length -Descending

  foreach ($file in $files) {
    [pscustomobject]@{
      Name = $file.Name
      SizeMB = [Math]::Round($file.Length / 1MB, 2)
      Modified = $file.LastWriteTime.ToString('yyyy-MM-dd')
    }
  }
}

$report = Get-LargeFile -Path $env:TEMP -MinSize 1GB
if ($report.Count -eq 0) {
  Write-Host 'No large files found.' -ForegroundColor Green
} else {
  $summary = @"
Found $($report.Count) files in $env:TEMP
"@
  Write-Warning $summary
  $report | Export-Csv -Path .\report.csv -NoTypeInformation 2>&1 > $null
}
