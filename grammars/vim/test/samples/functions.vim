function! s:Greet(name, ...) abort range dict closure
  let l:greeting = a:0 > 0 ? a:1 : 'Hello'
  return l:greeting . ', ' . a:name
endfunction

function g:Defaults(first, second = 2)
  return a:first + a:second
endfunction

function! foo#bar#Baz() abort
  call call('s:Greet', ['world'])
endfunction

function! s:obj.method() dict
  return self.value
endfunction

function! <SID>Mapped()
endfunction

for item in ['a', 'b']
  echo item
endfor

for [key, value] in items({'a': 1})
  echo key value
endfor

let i = 0
while i < 3
  let i += 1
  if i == 1
    continue
  elseif i == 2
    break
  else
    echo i
  endif
endwhile

try
  throw 'oops'
catch /oops/
  echo v:exception
finally
  echo 'done'
endtry
