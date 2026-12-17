/datum/ticket
    var/list/stops = list("pier", "gate")
    proc/first()
        return src.stops[1]

/proc/depart()
    var/datum/ticket/t = new /datum/ticket()
    return t?.first()
