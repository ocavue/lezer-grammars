// Find nearby stations with bike docks
MATCH (home:Station {code: $origin})
MATCH path = (home)-[:LINK*1..3]->(stop:Station)
WHERE stop.open AND stop <> home
WITH stop, min(length(path)) AS hops
OPTIONAL MATCH (stop)-[:HAS]->(dock:Dock)
WHERE dock.available = true
WITH stop, hops, count(dock) AS free
WHERE free >= $groupSize
RETURN stop.name AS station,
       hops,
       free
ORDER BY hops, free DESC
LIMIT 10;

// Record the chosen destination
MATCH (r:Rider {id: $rider})
MATCH (s:Station {code: $destination})
MERGE (r)-[visit:VISITED]->(s)
ON CREATE SET visit.total = 1
ON MATCH SET visit.total = visit.total + 1
RETURN s.name, visit.total;
