def greet [name: string] {
  $"Hello, ($name)!"
}

def --env go [dir: path] { cd $dir }

def --wrapped run [...rest] { ^cargo ...$rest }

def add [
  x: int
  y?: int
  --verbose (-v)
  --scale (-s): float = 1.0
  ...rest: any
]: int -> int {
  $x + ($y | default 0)
}

def typed [items: list<string>, opts: record<a: int, b: string>, f: closure(int)]: [
  string -> int
  nothing -> int
] { 1 }

def complete [kind: string@kinds, mode: string@"nu-complete mode"] {}

export def "str shout" [] { str upcase }
export const VERSION = "0.1.0"
export alias ll = ls -l
alias la = ls -a

extern "git push" [
  remote?: string   # The remote
  --force (-f)      # Force push
]

module greetings {
  export def hello [] { "hello" }
}

use std/log
use greetings *
use greetings [hello]
use std log
source file.nu
source-env env.nu
hide hello
overlay use spam
overlay hide spam

export-env {
  $env.FOO = "bar"
}

@example "Add one" { 1 | inc } --result 2
@search-terms increment plus
def inc [] { $in + 1 }

def "str shout twice" [] { str upcase }
