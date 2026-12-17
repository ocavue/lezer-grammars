enum Mode { IDLE, ACTIVE = 3, }
class Cache extends RefCounted:
	static var entries: Dictionary[String, int] = {}
	var size: int:
		get: return entries.size()
class Marker: func clear(): print("clear"); return
