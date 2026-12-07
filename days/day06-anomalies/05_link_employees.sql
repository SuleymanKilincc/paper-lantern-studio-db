-- Day 6 / step 5: point every employee at a job
ALTER TABLE employees ADD COLUMN job_id INTEGER REFERENCES jobs (job_id);

UPDATE employees AS e
SET job_id = j.job_id
FROM jobs AS j
WHERE j.job_title = e.job_title;

SELECT full_name, job_title, job_id FROM employees ORDER BY employee_id;
