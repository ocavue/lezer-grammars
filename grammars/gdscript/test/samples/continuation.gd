func is_visible_at(x: float) -> bool:
	return x >= 0.0 \
		# The far edge belongs to the next tile.
		and x < 1.0
