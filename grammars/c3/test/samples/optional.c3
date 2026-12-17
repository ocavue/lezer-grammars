fn int? first(int[] values)
{
    if (!values.len) return EMPTY~;
    return values[0];
}
fn int read(int[] values) => first(values) ?? 0;
