extends Node
func start():
	var double = func(n: int): return n * 2
	await get_tree().process_frame
	print(double.call(4))
	var scores = [1, 2].map(func(n):
		log_score(n)
		return n + 1
	)
	print(scores)

func log_score(n):
	print(n)
