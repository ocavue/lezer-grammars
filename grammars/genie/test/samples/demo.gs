[indent=4]
using GLib

class Ledger : Object
    total : int = 0
    count : int = 0

    def record (amount : int)
        total += amount
        count++

    def average () : double
        if count == 0
            return 0.0
        return (double) total / count

init
    var book = new Ledger ()
    for var n = 1 to 5
        book.record (n * 10)
    print ("Average: %.2f", book.average ())
