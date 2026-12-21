-- Day 18 / step 5: group by a combination of columns: one row per department and job title
SELECT d.department_name, j.job_title, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs        AS j ON j.job_id        = e.job_id
GROUP BY d.department_name, j.job_title
ORDER BY d.department_name, j.job_title;
