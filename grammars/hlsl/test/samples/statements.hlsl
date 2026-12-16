void Statements(uint n)
{
    float sum = 0;
    [unroll]
    for (uint i = 0; i < 4; i++)
        sum += i;
    [loop]
    while (sum > 0)
    {
        sum -= 1;
        if (sum < 2) break;
        continue;
    }
    [branch]
    if (n == 0)
        discard;
    else if (n == 1)
        sum = 1;
    else
        sum = 2;
    [flatten]
    if (n > 3) sum *= 2;
    do
    {
        n--;
    } while (n > 0);
    [call]
    switch (n)
    {
    case 0:
        sum = 0;
        break;
    default:
        break;
    }
    [unroll(4)]
    for (;;) { break; }
    {
        int scoped = 1;
    }
    ;
    return;
}
