<#
.SYNOPSIS
  Copies files to a backup folder.
.PARAMETER Path
  The source path.
.EXAMPLE
  Backup-Files -Path C:\data
#>
function Backup-Files {
  [CmdletBinding(SupportsShouldProcess = $true)]
  param(
    [Parameter(Mandatory, ValueFromPipeline = $true, Position = 0)]
    [ValidateNotNullOrEmpty()]
    [string]$Path,

    [ValidateSet('Full', 'Incremental')]
    [string]$Mode = 'Full',

    [int[]]$Days = @(1, 7),

    [switch]$Force
  )

  begin {
    $count = 0
  }
  process {
    if ($PSCmdlet.ShouldProcess($Path)) {
      Copy-Item -Path $Path -Destination $Destination -Force:$Force
      $count++
    }
  }
  end {
    Write-Verbose "Copied $count files"
  }
}

function Get-Square($n) { $n * $n }

function global:Invoke-Thing { 'global' }

filter Select-Even { if ($_ % 2 -eq 0) { $_ } }

$square = { param([int]$x) $x * $x }
& $square 4
$square.Invoke(5)
Get-Square -n 3
function One-Line { [CmdletBinding()] param($a) $a }
