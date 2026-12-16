# Summarize the largest files in a project
use std/log

const LIMIT = 10kb

# List files over a size limit, newest first
@example "Large Rust files" { big-files src --ext rs }
export def big-files [
  dir: path = .         # Directory to scan
  --ext (-e): string    # Only this extension
  --limit: filesize = $LIMIT
]: nothing -> table {
  let pattern = if $ext != null { $"($dir)/**/*.($ext)" } else { $"($dir)/**/*" }
  glob $pattern
  | each {|file| ls -l $file | first }
  | where size > $limit and type == file
  | sort-by modified --reverse
  | select name size modified
}

def main [...dirs: string] {
  mut total = 0b
  for dir in $dirs {
    let files = big-files $dir
    $total += ($files | get size | math sum)
    match ($files | length) {
      0 => { log info $"($dir): nothing to report" }
      1..5 => { log warning $"($dir): a few large files" }
      _ => { print ($files | table -e) }
    }
  }
  let summary = {dirs: ($dirs | length), "total size": $total, at: (date now)}
  try {
    $summary | to json | save -f summary.json
  } catch {|err|
    log error $err.msg
  }
  $env.LAST_SCAN = $summary.at
  ^git status --short o+e>| lines | str replace -r '^\s+' ''
}
