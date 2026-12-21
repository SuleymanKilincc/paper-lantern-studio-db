-- Day 20 / step 2: a recursive CTE starts at the top and walks down the hierarchy
WITH RECURSIVE org AS (
    -- anchor: the one person with no manager (level 0)
    SELECT employee_id, full_name, manager_id,
           0 AS level,
           full_name::text AS path
    FROM employees
    WHERE manager_id IS NULL

    UNION ALL

    -- recursive member: everyone whose manager is already in org
    SELECT e.employee_id, e.full_name, e.manager_id,
           o.level + 1,
           o.path || ' > ' || e.full_name
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
)
SELECT level,
       repeat('  ', level) || full_name AS person,
       path
FROM org
ORDER BY path;
