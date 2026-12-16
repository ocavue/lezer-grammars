UNWIND [n IN range(1, 9) WHERE n % 2 = 1 | n ^ 2] AS value
RETURN CASE WHEN value > 40 THEN 'high' ELSE 'low' END AS band;
RETURN $items[1..], $items[0], 1 + 2 * 3;
RETURN true = 1 IN [1], true = null IS NULL;
RETURN true = 'elm' STARTS WITH 'e', true = 'oak' =~ 'o.*';
RETURN 1<-2, (a)< -2;
