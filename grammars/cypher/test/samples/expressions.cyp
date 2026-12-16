UNWIND [n IN range(1, 9) WHERE n % 2 = 1 | n ^ 2] AS value
RETURN CASE WHEN value > 40 THEN 'high' ELSE 'low' END AS band;
RETURN $items[1..], $items[0], 1 + 2 * 3;
