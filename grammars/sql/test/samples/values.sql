-- users and orders
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP
);

INSERT INTO users (id, name) VALUES (1, 'Alice'), (2, 'O''Brien');

/* join with aggregate */
SELECT u.id, u.name, COUNT(o.id) AS total
FROM users AS u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.id > 0 AND u.name LIKE 'A%'
GROUP BY u.id, u.name
HAVING COUNT(o.id) >= 1
ORDER BY total DESC;

UPDATE users SET name = 'Bob' WHERE id = 3.5;
DELETE FROM users WHERE id IN (1, 2);
