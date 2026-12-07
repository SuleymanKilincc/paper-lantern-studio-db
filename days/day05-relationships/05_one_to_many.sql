-- Day 5 / step 5: one department, many people
SELECT full_name, job_title
FROM employees
WHERE department_id = 2
ORDER BY employee_id;
