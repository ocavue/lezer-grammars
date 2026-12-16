vim9script

command -bar -nargs=* Hello {
  echo 'hello'
  echo <q-args>
}

var pair: tuple<string, ...list<string>> = ('a', 'b')
