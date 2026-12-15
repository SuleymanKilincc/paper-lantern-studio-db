-- Day 15 / step 6: COALESCE picks the first value that is not NULL

-- good use: what to SHOW when an e-mail address is missing
SELECT full_name, COALESCE(work_email, '(no e-mail yet)') AS email_to_show
FROM employees ORDER BY employee_id;

-- bad use: pretending "unknown" is zero changes the answer
SELECT round(avg(salary), 0)              AS average_of_the_known,
       round(avg(COALESCE(salary, 0)), 0) AS average_if_unknown_were_zero
FROM employees;
