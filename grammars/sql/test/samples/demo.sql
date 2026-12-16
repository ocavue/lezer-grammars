-- Monthly revenue per customer
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  total NUMERIC(10, 2) DEFAULT 0.00,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO orders (customer_id, total) VALUES (1, 19.99), (2, 5.00);

WITH monthly AS (
  SELECT
    customer_id,
    date_trunc('month', created_at) AS month,
    SUM(total) AS revenue
  FROM orders
  WHERE created_at >= '2026-01-01'
  GROUP BY customer_id, month
)
SELECT c.name, m.month, m.revenue
FROM monthly AS m
JOIN customers AS c ON c.id = m.customer_id
WHERE m.revenue > 100 AND c.email IS NOT NULL
ORDER BY m.revenue DESC
LIMIT 10;

UPDATE customers SET vip = TRUE WHERE id IN (SELECT customer_id FROM monthly);
