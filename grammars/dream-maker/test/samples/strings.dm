/proc/seat_sign(count)
    var/label = "[count] [count == 1 ? "seat" : "seats"]"
    var/note = {"Boarding:
[label] left. Say "hello"!"}
    return "[note]\n\[end]"
