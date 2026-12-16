def name = 'Groovy'
def singled = 'it\'s a \'single\' string with $no interpolation'
def doubled = "Hello, $name!"
def dotted = "Path: $person.address.city."
def expr = "Sum: ${1 + 2} and ${items.collect { it * 2 }.join(',')}"
def empty = "${}"
def escaped = "a \"quote\", a \$dollar, a tab\t and unicode \u00e9"
def tripleSingle = '''
line one
line 'two' with ''quotes''
'''
def tripleDouble = """
Dear $name,
  total: ${order.total}
"""
def slashy = /[a-z]+\/\d+/
def slashyWithDollar = /price: \$$amount/
def multilineSlashy = /one
two/
def dollarSlashy = $/
    C:\path\to\file
    $name and $$ and $/ escaped
/$
def ratio = total / count / 2
def matcher = text =~ /^\w+$/
def matches = text ==~ /\d+/
def gstringKey = ["$prefix-key": 1, 'plain': 2, (computed): 3]
def concat = 'a' + "b" + '''c''' + """d"""
def emptySingle = ''
def emptyDouble = ""
def continued = "first \
second"
def adjacent = "$a${b}|$a$b"
def nested = "Failed to fetch $url${code > 0 ? " (HTTP $code)" : ""}"
