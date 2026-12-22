-- Day 21 / step 8: the best paid person of each department (a window result is filtered one level up)

-- the naive version: NULL sorts first in DESC, so people with no salary "win"
WITH ranked AS (
    SELECT d.department_name, e.full_name, e.salary,
           rank() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS place
    FROM employees AS e
    JOIN departments AS d ON d.department_id = e.department_id
)
SELECT department_name, full_name, salary
FROM ranked
WHERE place = 1
ORDER BY department_name, full_name;

-- the honest version
WITH ranked AS (
    SELECT d.department_name, e.full_name, e.salary,
           rank() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC NULLS LAST) AS place
    FROM employees AS e
    JOIN departments AS d ON d.department_id = e.department_id
)
SELECT department_name, full_name, salary
FROM ranked
WHERE place = 1
ORDER BY department_name, full_name;
