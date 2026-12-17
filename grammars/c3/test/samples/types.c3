module buffer <Type, CAPACITY>;
struct Buffer
{
    Type[CAPACITY] data;
}
alias Bytes = Buffer{char, 16};
Buffer{char, 16} message;
