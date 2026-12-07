-- Day 8 / step 4: how many employees does each department have?
SELECT d.department_name, count(e.employee_id) AS people
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_id, d.department_name
ORDER BY people DESC, d.department_name;
