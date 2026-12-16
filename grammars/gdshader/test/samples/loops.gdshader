void fragment() {
    int sum = 0;
    for (int i = 0; i < 5; i++) {
        if (i == 2) continue;
        sum += i;
    }
    while (sum > 6) sum--;
    do { ++sum; } while (sum < 4);
    switch (sum) {
        case 6: COLOR = vec4(1.0); break;
        default: discard;
    }
}
