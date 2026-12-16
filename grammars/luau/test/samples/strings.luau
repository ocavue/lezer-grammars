--[=[ a ]] comment ]=]
local msg = [==[a ]=] b]==]
local nested = `hello {format({key = `id {id}`})}!`
local escaped = `\{literal} \` {a + b}`
local rocket = `\u{1F680} {name}`
print "hello"
print [[hello]]
print(`hello {name}`)
local spaced = `{ {x} }`
