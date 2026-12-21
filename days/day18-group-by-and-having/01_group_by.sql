-- Day 18 / step 1: GROUP BY turns many rows into one row per group

-- how many people work in each department? (one result row per department)
SELECT d.department_name, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
GROUP BY d.department_name
ORDER BY d.department_name;

-- the same idea inside one table: how many people hold each job?
SELECT j.job_title, count(*) AS people
FROM employees AS e
JOIN jobs AS j ON j.job_id = e.job_id
GROUP BY j.job_title
ORDER BY j.job_title;
