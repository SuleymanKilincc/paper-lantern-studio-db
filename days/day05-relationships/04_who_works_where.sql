-- Day 5 / step 4: follow each person's number to their department
SELECT e.full_name, d.department_name, d.floor
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
ORDER BY e.employee_id;
