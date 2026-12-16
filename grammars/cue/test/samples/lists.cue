values: [1, 2, 3]
pairs: [for i, v in values if v > 1 {index: i, value: v}]
first: values[0]
if len(values) > 0 {
	count: len(values)
}
