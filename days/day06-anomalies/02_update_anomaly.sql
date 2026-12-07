-- Day 6 / step 2: rename a job, but miss a row (then we undo it)
BEGIN;
UPDATE employees SET job_title = '2D Artist' WHERE full_name = 'Hana Kim';

SELECT full_name, job_title
FROM employees
WHERE department_id = 7
ORDER BY employee_id;

ROLLBACK;
