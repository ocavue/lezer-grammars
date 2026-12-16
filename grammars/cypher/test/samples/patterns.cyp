MATCH (a:City)<-[r:ROAD|RAIL]-(b)
WHERE b.name STARTS WITH 'M' AND r.cost IS NOT NULL
RETURN DISTINCT b {.name, price: r.cost};
CREATE (:Place {id: 5})-[:NEAR]->(:Place);
MATCH (a)< -[:R]- (b) RETURN a;
MATCH (a)- - >{1,3}(b) RETURN b;
