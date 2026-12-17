template Twice(alias op)
{
    auto Twice(T)(T x) if (is(T == int))
    {
        return op(op(x));
    }
}
alias Increment = Twice!(x => x + 1);
static assert(Increment!int(3) == 5);
mixin("int generated;");
