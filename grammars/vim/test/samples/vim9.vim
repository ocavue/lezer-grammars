vim9script

# A Vim9 script comment
import autoload 'dist/util.vim'

const LIMIT = 10
var count: number = 0
var names: list<string> = []
var table: dict<list<number>> = {a: [1], b: [2]}
final cache = {}

export def Add(x: number, y: number = 1): number
  return x + y
enddef

def Apply(F: func(number): number, ...rest: list<any>): list<number>
  var result = []
  for n: number in range(LIMIT)
    result->add(F(n))
  endfor
  return result
enddef

def Process()
  count += 1
  names = ['a', 'b']
  g:last = count
  &tabstop = 2
  Add(1, 2)
  var Double = (n: number): number => n * 2
  var total = [1, 2, 3]
    ->map((_, v) => v * 2)
    ->reduce((acc, v) => acc + v, 0)
  echo $'total: {total} of {LIMIT}'
  timer_start(10, (_) => {
    echo 'later'
  })
  var config = {
    name: 'demo',  # inline comment
    size: 3,
  }
  if count > LIMIT
      || count < 0
    echo 'out of range'
  endif
enddef
