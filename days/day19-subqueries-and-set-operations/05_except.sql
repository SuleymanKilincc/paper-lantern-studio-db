-- Day 19 / step 5: EXCEPT subtracts one result set from another

-- all employees EXCEPT the people who have an assignment = who is on no project?
SELECT full_name
FROM employees
EXCEPT
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
ORDER BY full_name;
