enum greeting = q"αβ
hello
αβ";
int afterLabel;

enum line = q{ // }  int x; };
int afterLine;
enum paragraph = q{ // }  int y; };
int afterParagraph;

enum adjacent = q{ fooq"hi" };
int afterIdentifier;

bool even(int n) { return n % 2 == 0; }
enum parity = 1.even;
enum width = 0x10.sizeof;
enum fraction = 0x1.fp+2;

void load() {
    auto text = import("x");
}

enum accentedLabel = q"á
text
á";
int afterAccentedLabel;

enum accentedName = q{ foóq"hi" };
int afterAccentedName;
