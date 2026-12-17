def hello
	'world'

def greet name, { greeting = 'Hello', ...rest } = {}, ...others
	"{greeting} {name}"

def user.full-name value do self.#name = value

export def load url\string, retries\number = 3
	const res = await window.fetch(url)
	return res.json! if res.ok?
	throw new Error "Failed: {res.status}"

let square = do(x) x * x
let pick = do |item, index| item[index]
let names = people.filter(&.active?).map do $1.name
let sum = list.reduce(&, 0) do(memo, value)
	memo + value

log 1, 2, 'three'
log /\d+/, 4
log [1, 2].concat(3), key: 'value', if: yes
foo..bar..baz(1)?.qux
el.addEventListener('click', &, passive: yes) do(e)
	e.preventDefault!
	yield e

promise
	.then do(res) res.json!
	.catch do null
	.finally(cleanup)

call(
	first,
	second do
		nested!
	third
)
