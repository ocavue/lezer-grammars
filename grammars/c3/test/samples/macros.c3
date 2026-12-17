macro @trace(#value, $enabled)
{
    $if $enabled:
        io::printn(#value);
    $else
        return;
    $endif
}
