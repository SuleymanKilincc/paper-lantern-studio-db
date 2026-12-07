-- Day 6 / step 7: remove the copies
ALTER TABLE employees ALTER COLUMN job_id SET NOT NULL;
ALTER TABLE employees DROP COLUMN job_title;

SELECT * FROM employees ORDER BY employee_id;
