a = [for (i = [0:4]) if (i % 2) each [i, -i] else 0];
b = [for (j = 1; j < 16; j = j * 2) let (k = j + 1) k];
c = [for (x = a, y = b) [x, y],];
