-- Day 3 / step 3: UPDATE with a WHERE, and RETURNING to see exactly what changed
UPDATE departments
SET budget = 80000.00
WHERE department_name = 'QA'
RETURNING *;
