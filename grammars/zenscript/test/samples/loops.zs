/* Count the occupied slots. */
var used = 0;
for slot in 0 .. slots.length {
    if (slots[slot].empty) continue;
    ++used;
}
println(used == 0 ? 'empty' : used as string);
if (used as int < 4) println(used); else println("full");
