USE NS transit DB routes;

DEFINE TABLE station SCHEMAFULL;
DEFINE FIELD title ON station TYPE string;
DEFINE FIELD active ON station TYPE bool DEFAULT true;
DEFINE TABLE track TYPE RELATION IN station OUT station;
DEFINE FIELD minutes ON track TYPE int;

BEGIN TRANSACTION;
CREATE station:north SET title = "North Pier";
CREATE station:market SET title = "Market";
CREATE station:park SET title = "Park Lane";

RELATE station:north->track->station:market SET minutes = 6;
RELATE station:north->track->station:park SET minutes = 12;
COMMIT TRANSACTION;

-- Show nearby stops with a direct connection.
LET $budget = 10;
SELECT title,
    ->(track WHERE minutes <= $budget)->station.title AS nearby
FROM station
WHERE active
ORDER BY title;
