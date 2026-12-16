CALL db.labels() YIELD label RETURN label;
CALL { MATCH (x) RETURN count(*) AS total } RETURN total;
RETURN 1 AS n UNION ALL RETURN 2 AS n;
CALL db /*note*/ . labels();
