MATCH (n:Old) REMOVE n:Old SET n:New, n += $props RETURN n;
MATCH (n:Temp) DETACH DELETE n;
