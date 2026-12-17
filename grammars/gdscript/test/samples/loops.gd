func count(values: Array[int]) -> int:
	var total := 0
	for n: int in values:
		if n < 0: continue
		total += n
	while total > 100:
		total -= 10
	return total
