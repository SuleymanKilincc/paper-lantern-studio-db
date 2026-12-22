-- Day 21 / step 5: three ways to number rows, and what each does with a tie
SELECT d.department_name,
       e.full_name,
       e.salary,
       row_number() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC, e.full_name) AS row_no,
       rank()       OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS rank,
       dense_rank() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS dense_rank
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE d.department_name IN ('Art', 'QA')
ORDER BY d.department_name, e.salary DESC, e.full_name;
