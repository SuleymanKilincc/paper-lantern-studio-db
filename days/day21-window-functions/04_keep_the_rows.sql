-- Day 21 / step 4: OVER computes over a group of rows without folding them into one
SELECT e.full_name,
       d.department_name,
       e.salary,
       count(*)      OVER (PARTITION BY e.department_id) AS people_in_department,
       max(e.salary) OVER (PARTITION BY e.department_id) AS top_salary_there
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE d.department_name IN ('Art', 'Programming')
ORDER BY d.department_name, e.full_name;
