def street = user?.address?.street
def displayName = user.name ?: 'anonymous'
def names = people*.name
def upper = String.&toUpperCase
def ref = String::valueOf
def field = obj.@field
def compare = a <=> b
def power = 2 ** 10
def found = 'a' in letters
def missing = 'z' !in letters
def isString = value instanceof String
def notString = value !instanceof String
def number = '42' as Integer
def list = [3, 1, 2] as LinkedList<Integer>
def cast = (int) 3.7
def negative = (long) -1
def shifted = 1 << 4 >> 2 >>> 1
def bits = a & b | c ^ ~d
def logic = !a && b || c
def ternary = a > b ? a : b
def elvisAssign = null
elvisAssign ?= 'default'
counter += 1; counter -= 1; counter *= 2; counter /= 2
counter **= 2
counter++
--counter
def item = list?[0]
def spreadCall = method(*args)
def spreadMap = [*:defaults, extra: true]
def equal = a === b && a !== c
def chained = list
    .findAll { it > 1 }
    .collect { it * 2 }
    ?.sum()
def multiline = condition
    ? 'yes'
    : 'no'
def numbers = [0x1F, 0b1010, 1_000_000, 1.5e3, 12L, 3.14f, 2.5d, 100G, 1.23G]
