-- Day 18 / step 3: sums and averages ignore NULL; count(salary) tells us how many values were used

SELECT d.department_name,
       count(e.employee_id)                       AS people,
       count(e.salary)                            AS known_salaries,
       count(e.employee_id) - count(e.salary)     AS unknown_salaries,
       sum(e.salary)                              AS known_payroll,
       round(avg(e.salary), 2)                    AS average_known,
       min(e.salary)                              AS lowest_known,
       max(e.salary)                              AS highest_known
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_name
ORDER BY d.department_name;
