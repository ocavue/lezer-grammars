// A row of round steps
$fn = 48;
count = 5;
pitch = 12;

function height(i) = 2 + i * 2;

module step(h, radius = 5) {
    color("teal")
        cylinder(h = h, r = radius);
}

module staircase(n) {
    for (i = [0:n - 1]) {
        translate([i * pitch, 0, 0])
            step(height(i));
    }
}

staircase(count);
