#priority 20
import crafttweaker.api.item.IItemStack;

// Turn spare planks into bundles of sticks.
function addBundle(name as string, plank as IItemStack, count as int) as void {
    if count < 1 || count > 16 {
        return;
    }

    val sticks = <item:minecraft:stick> * count;
    craftingTable.addShaped("sticks_" + name, sticks, [
        [plank],
        [plank],
        [plank]
    ]);
}

val yields as int[string] = {
    "spruce": 6,
    "birch": 5
};

for wood, count in yields {
    val plank = <item:minecraft:${wood}_planks>;
    addBundle(wood, plank, count);
}
