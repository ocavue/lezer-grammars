enum Mode (Printable) : int { ON, OFF }
enum Flag (Printable) { YES, NO }
enum Color (Printable, Ordered) { RED, BLUE }
enum Rank (Printable, Ordered) : char { LOW, HIGH }
enum Code (Printable) : int (String text) { OK { "ok" }, ERR { "error" } }
enum Size : (int width) { SMALL { 1 }, LARGE { 2 } }
enum State { READY, DONE }
constset Mask : inline uint { READ = 1, WRITE = 2 }
