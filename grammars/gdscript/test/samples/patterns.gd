func describe(value):
	match value:
		[0, var x, ..] when x > 0:
			return x
		{"id": var id, ..}: return id
		1, 2: return true
		_: return null
