let integer = 1_000
let values = [0xff, 0b1010, 0o17, -5, 1.5e3, .25, 2n]
let units = [10px, 50%, 2s, 0.5hours, (1 + 2)ms]
let flags = [true, false, yes, no, null, nil, undefined]
let symbol = :foo-bar

let single = 'No {interpolation}, but \'escapes\' \n work'
let double = "Hi {user.name or "there"}, \{not code\} {a + {b: 1}.b}"
let template = `Line one
line {count + 1}`
let raw = '''
	It's {raw}
	\text
'''
let long = """
	Total: {items.map(do $1.price).join(', ')}
	"quoted"
"""
let tagged = html`<b>{name}</b>`

let pattern = /^\/api\/[a-z/]+\d*$/gi
let ratio = width / height / 2
let multi = ///
	^ \d+
	(px|em)? $
///g
let parts = path.split(/\s+/)
let half = (a + b) /2
