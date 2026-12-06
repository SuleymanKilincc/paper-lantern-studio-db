-- Day 4 / step 4: now we can point at exactly one row: the one with the larger id
DELETE FROM departments
WHERE department_id = (SELECT max(department_id) FROM departments WHERE department_name = 'Art');

SELECT department_id, department_name, budget
FROM departments
ORDER BY department_id;
