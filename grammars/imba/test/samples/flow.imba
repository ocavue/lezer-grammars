if score > 100 and !paused
	win!
elif score is 0 or score isnt previous
	wait!
else
	play!

stop! unless running?
let label = count == 1 ? 'item' : 'items'
let nested = a ? b ? 1 : 2 : c ? {yes: 1} : null

switch status
	when 'open', 'new'
		yes
	when 'closed' then no
	else nil

for item, i in items when item.ready? by 2
	continue if i % 2
	break

for own key, value of object
	log key, value

for n in [0 .. 10]
	log n
for n in [0 ... 10]
	log n

while queue.length
	queue.shift!
until done?
	step!
loop
	break

try
	risky!
catch error
	log error
finally
	cleanup!

let when = 1
let by = when + 2
let typ = typeof value
delete cache[key]
let ok = value isa Array and key in map and value !isa Map
let found = item in list ? item : null
let missing = item not in list
let other = value !instanceof Map
let bits = flags & MASK | ~OTHER ^ 1 << 3 >>> 2
total += 1
total ||= 2
total ??= 3
changed = yes if state =? next
let range = -1
let minus = a - b
let dashed = a-b
let chained = a <= b && b >= c || c != d
