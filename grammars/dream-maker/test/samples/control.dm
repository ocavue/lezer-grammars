/proc/sum(limit)
    var/total = 0
    for(var/i in 1 to limit)
        switch(i)
            if(1, 3)
                continue
            else
                total += i
    return total / 2
