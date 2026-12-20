-- Day 17 / step 5: a self join reads one table twice, under two names (e = employee, m = manager)

-- "who is my manager?" The inner join drops the person without a manager
SELECT e.full_name AS employee, m.full_name AS manager
FROM employees AS e
JOIN employees AS m ON m.employee_id = e.manager_id
ORDER BY m.full_name, e.full_name;

-- the left join keeps Emre too
SELECT e.full_name AS employee, COALESCE(m.full_name, '(nobody)') AS manager
FROM employees AS e
LEFT JOIN employees AS m ON m.employee_id = e.manager_id
ORDER BY e.employee_id;

-- who leads nobody? join the other way round and keep the unmatched rows
SELECT m.full_name AS leads_nobody
FROM employees AS m
LEFT JOIN employees AS e ON e.manager_id = m.employee_id
WHERE e.employee_id IS NULL
ORDER BY m.full_name;
