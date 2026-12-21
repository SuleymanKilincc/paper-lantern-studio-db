-- Day 19 / step 2: IN checks membership in a list produced by a subquery

-- managers: their employee_id appears as somebody's manager_id
SELECT full_name
FROM employees
WHERE employee_id IN (SELECT manager_id FROM employees)
ORDER BY full_name;

-- who is NOT a manager? NOT IN looks right, but the subquery contains NULL (Emre's manager_id)
SELECT full_name
FROM employees
WHERE employee_id NOT IN (SELECT manager_id FROM employees)
ORDER BY full_name;

-- remove the NULL from the subquery list and the answer appears (11 people)
SELECT full_name
FROM employees
WHERE employee_id NOT IN (SELECT manager_id FROM employees WHERE manager_id IS NOT NULL)
ORDER BY full_name;
