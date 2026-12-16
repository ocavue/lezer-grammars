title: "hello\nworld"
data: '\x01\xff'
literal: #"a "quoted" value \#(title)"#
message: """
	Hello \(title)
	Ready
	"""
match: =~"^[a-z]+$"
