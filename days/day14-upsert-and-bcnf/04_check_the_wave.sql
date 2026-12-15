-- Day 14 / step 4: did everyone on the list arrive?
SELECT count(*)           AS on_the_list,
       count(e.employee_id) AS in_the_database
FROM hr_sheet AS h
LEFT JOIN employees AS e ON e.work_email = lower(trim(h.work_email));

-- Who is missing, and why?
SELECT h.full_name, h.department, h.job_title
FROM hr_sheet AS h
LEFT JOIN employees AS e ON e.work_email = lower(trim(h.work_email))
WHERE e.employee_id IS NULL;

-- The people of the wave, now with real names for department and job
SELECT e.full_name, d.department_name, j.job_title, e.hired_on
FROM hr_sheet AS h
JOIN employees   AS e ON e.work_email    = lower(trim(h.work_email))
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs        AS j ON j.job_id        = e.job_id
ORDER BY e.hired_on, e.full_name;
