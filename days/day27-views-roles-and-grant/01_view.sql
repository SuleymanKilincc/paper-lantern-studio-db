-- Day 27 / step 1: a view is a saved question: a staff list with no salary in it
CREATE VIEW staff_directory AS
SELECT e.employee_id, e.full_name, e.work_email, d.department_name, j.job_title
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs AS j ON j.job_id = e.job_id;

SELECT * FROM staff_directory ORDER BY employee_id LIMIT 6;
