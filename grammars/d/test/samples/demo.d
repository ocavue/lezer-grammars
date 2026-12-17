module tally;

import std.stdio : writeln;
import std.string : split, toLower;

size_t[string] countWords(string text)
{
    size_t[string] counts;
    foreach (word; text.toLower.split)
    {
        ++counts[word];
    }
    return counts;
}

void main()
{
    auto counts = countWords("Red blue red");
    foreach (word, count; counts)
        writeln(word, ": ", count);
}

unittest
{
    assert(countWords("One ONE")["one"] == 2);
}
