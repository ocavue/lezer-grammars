MATCH (a:City)<-[r:ROAD|RAIL]-(b)
WHERE b.name STARTS WITH 'M' AND r.cost IS NOT NULL
RETURN DISTINCT b {.name, price: r.cost};
CREATE (:Place {id: 5})-[:NEAR]->(:Place);
MATCH (a)< -[:R]- (b) RETURN a;
MATCH (a)- - >{1,3}(b) RETURN b;
MATCH (a), (b) WHERE (a)<--(b) RETURN a;
MATCH (a), (b) WHERE (a)--(b) AND b.ok RETURN a;
MATCH (a), (b) WHERE (a)-[r]-(b) OR b.ok RETURN a;
RETURN (a)<--(b)-->(c), (5)--(2), 1<-2;
