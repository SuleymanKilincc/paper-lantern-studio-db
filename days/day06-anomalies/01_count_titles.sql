-- Day 6 / step 1: how many people hold each job?
SELECT job_title, count(*) AS people
FROM employees
GROUP BY job_title
ORDER BY job_title;
