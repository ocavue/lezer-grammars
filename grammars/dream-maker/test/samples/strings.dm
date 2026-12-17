/proc/seat_sign(count)
    var/label = "[count] [count == 1 ? "seat" : "seats"]"
    var/note = {"Boarding:
[label] left. Say "hello"!"}
    return "[note]\n\[end]"

/obj/signpost
    name = "\proper North Gate"
    proc/describe()
        var/title = "\the [src]\nNext stop"
        return {"[title] (\ref[src]) \Roman[4]"}
