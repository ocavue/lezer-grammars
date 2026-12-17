/+ outer /+ inner +/ still outer +/
enum raw = r"a\b";
enum path = `C:\tmp`w;
enum quoted = "a\n\"b"d;
enum ch = '\u03BB';
enum code = q{ void f() { writeln("}"); } };
enum nested = q"[one [two] three]";
enum line = q"END
first
last
END";
enum custom = q"/data/";
