func make():
	return func():
		return 42

func run():
	var skip = func(): return
	skip.call()
	var log_pair = func(): print("start"); print("end")
	log_pair.call()

func factory(): return func():
	return 1

func make_logger(): print("created"); return func():
	print("called")
