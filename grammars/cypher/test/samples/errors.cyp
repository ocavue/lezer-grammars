RETURN 2 + ;
RETURN 3;
MATCH (n:) RETURN n;
MATCH (s) RETURN s;
MATCH ()-[*1.5..3]->() RETURN 1;
MATCH ()-[*1..3]->() RETURN 2;
MATCH ()-->{}() RETURN 1;
MATCH ()-->{,2}() RETURN 2;
