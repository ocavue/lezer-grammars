#define CAPACITY 6

/obj/lantern
    name = "brass lantern"
    var/fuel = CAPACITY
    var/lit = 0

    verb/light()
        set src in usr.contents
        if(lit)
            return
        if(!fuel)
            usr << "The lantern is empty."
            return
        lit = 1
        world << "[usr] lights [src]."
        spawn(10)
            burn()

    proc/burn()
        while(lit && fuel > 0)
            fuel--
            sleep(10)
        lit = 0
        world << "[src] goes dark."

    verb/refill()
        fuel = CAPACITY
        usr << "Fuel left: [fuel]"
