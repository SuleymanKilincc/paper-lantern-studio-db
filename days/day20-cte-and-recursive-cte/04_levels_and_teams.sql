-- Day 20 / step 4: use the recursive result like a table and summarize it with GROUP BY
WITH RECURSIVE org AS (
    SELECT employee_id, full_name, 0 AS level
    FROM employees
    WHERE manager_id IS NULL

    UNION ALL

    SELECT e.employee_id, e.full_name, o.level + 1
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
)
SELECT level, count(*) AS people
FROM org
GROUP BY level
ORDER BY level;
