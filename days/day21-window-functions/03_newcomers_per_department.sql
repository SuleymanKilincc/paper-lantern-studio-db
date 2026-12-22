-- Day 21 / step 3: who joined in the first quarter of 2027, department by department?
SELECT d.department_name,
       count(e.employee_id) AS newcomers
FROM departments AS d
LEFT JOIN employees AS e
       ON e.department_id = d.department_id
      AND e.hired_on >= DATE '2027-01-01'
      AND e.hired_on <  DATE '2027-04-01'
GROUP BY d.department_name
ORDER BY newcomers DESC, d.department_name;
