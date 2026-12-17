LET $open = (SELECT VALUE id FROM station WHERE active);
select title, (SELECT VALUE minutes FROM track WHERE in = $parent.id) AS times
FROM $open;
RETURN $open[0] ?? NONE;
