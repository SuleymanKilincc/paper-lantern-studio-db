-- Day 18 / step 4: WHERE filters rows before grouping; HAVING filters whole groups after it

-- groups with at least three people (HAVING sees the result of count)
SELECT d.department_name, count(e.employee_id) AS people
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_name
HAVING count(e.employee_id) >= 3
ORDER BY people DESC, d.department_name;

-- both clauses together: first keep only known salaries, then keep groups paid 6000 or more
SELECT d.department_name,
       count(*)        AS paid_people,
       sum(e.salary)   AS known_payroll
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE e.salary IS NOT NULL
GROUP BY d.department_name
HAVING sum(e.salary) >= 6000
ORDER BY known_payroll DESC, d.department_name;
