class_name HealthMeter extends Node

var hp: int: get = read_hp, set = write_hp
var alive: get = is_alive

func read_hp() -> int: return hp
func write_hp(value: int): hp = maxi(value, 0)
func is_alive() -> bool: return hp > 0
