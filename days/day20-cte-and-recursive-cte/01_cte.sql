-- Day 20 / step 1: WITH gives a query a name; the name lives for one statement
WITH dept_payroll AS (
    SELECT d.department_name,
           count(e.employee_id) AS people,
           sum(e.salary)        AS known_payroll
    FROM departments AS d
    LEFT JOIN employees AS e ON e.department_id = d.department_id
    GROUP BY d.department_name
)
SELECT department_name, people, known_payroll
FROM dept_payroll
WHERE people >= 3
ORDER BY known_payroll DESC NULLS LAST, department_name;
