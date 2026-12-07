-- Day 5 / step 6: rename a department once: everyone sees it (then we undo it)
BEGIN;
UPDATE departments SET department_name = 'Design' WHERE department_id = 3;

SELECT e.full_name, d.department_name
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE d.department_id = 3;

ROLLBACK;
