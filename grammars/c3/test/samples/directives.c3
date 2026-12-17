macro @dump($items)
{
    $foreach $item : $items:
        io::printn($item);
    $endforeach
}
