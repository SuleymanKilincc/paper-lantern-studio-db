-- Day 17 / step 4: RIGHT JOIN and FULL JOIN

-- RIGHT JOIN keeps every row of the right table (it is a LEFT JOIN read backwards)
SELECT d.department_name, e.full_name
FROM employees AS e
RIGHT JOIN departments AS d ON d.department_id = e.department_id
WHERE e.employee_id IS NULL;

-- FULL JOIN keeps both sides: spaces nobody uses AND people without a space
SELECT p.space_code, e.full_name
FROM parking_spaces AS p
FULL JOIN employees AS e ON e.employee_id = p.employee_id
ORDER BY p.space_code, e.full_name;
