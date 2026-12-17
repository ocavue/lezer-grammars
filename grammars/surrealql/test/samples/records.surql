RETURN [gate:17, gate:9west, gate:⟨north pier⟩, gate:`east-end`];
RETURN reading:[station:park, 42];
RETURN slot:{row: 7, seat: "D"};
CREATE badge:ulid();
SELECT * FROM gate:10..=20;
RETURN r'gate:17';
RETURN person:-1;
SELECT * FROM person:1>..=10;
SELECT * FROM person:a..9west;
RETURN person:u"01915d6e-c7c4-7000-8000-000000000000";
SELECT * FROM person:-9..=-1;
SELECT * FROM person:1.. LIMIT 2;
SELECT * FROM person:1..-- No upper bound
;
SELECT * FROM person:..-- All keys
LIMIT 3;
