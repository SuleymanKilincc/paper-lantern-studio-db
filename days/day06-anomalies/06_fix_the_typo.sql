-- Day 6 / step 6: the row that matched nothing
UPDATE employees
SET job_id = (SELECT job_id FROM jobs WHERE job_title = 'Programmer')
WHERE full_name = 'Kenji Watanabe';

SELECT full_name FROM employees WHERE job_id IS NULL;
