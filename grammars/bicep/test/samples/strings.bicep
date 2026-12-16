// Nested interpolation
var label = 'it\'s ${true ? 'v${1}' : 'off'}'
var raw = '''
first
second'''
var message = $'''
Label: ${label}
'''
