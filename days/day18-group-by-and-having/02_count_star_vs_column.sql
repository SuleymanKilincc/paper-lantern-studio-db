-- Day 18 / step 2: count(*) counts rows; count(column) counts known values only

-- start from departments and keep the empty ones with LEFT JOIN (Day 17)
SELECT d.department_name,
       count(*)            AS rows_after_join,
       count(e.employee_id) AS people,
       count(e.salary)     AS known_salaries
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_name
ORDER BY d.department_name;
