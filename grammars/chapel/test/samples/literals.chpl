// packet fields
const mask = 0b1010_1100 | 0o71;
const scale = 0x1.fp+3 + .25e-2i;
/* outer /* inner */ end */
const raw = b"ok\x00";
const lines = """a "quote"
and a second line""";
const ready = true && !false;
