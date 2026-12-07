-- Day 6 / step 8: ask the first question again
SELECT j.job_title, count(e.employee_id) AS people
FROM jobs AS j
LEFT JOIN employees AS e ON e.job_id = j.job_id
GROUP BY j.job_id, j.job_title
ORDER BY j.job_id;
