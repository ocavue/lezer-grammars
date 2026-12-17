class_name CoinCounter
extends Node

## Updates the HUD when the player picks up coins.
signal goal_reached(total: int)

@export_range(1, 100) var goal: int = 10
@onready var label: Label = $HUD/Score

var coins := 0

func _ready() -> void:
	reset()

func collect(amount: int = 1) -> void:
	if amount <= 0 or coins >= goal:
		return
	coins = mini(coins + amount, goal)
	label.text = "%d / %d" % [coins, goal]
	if coins == goal:
		goal_reached.emit(coins)

func reset() -> void:
	coins = 0
	label.text = "Ready"
