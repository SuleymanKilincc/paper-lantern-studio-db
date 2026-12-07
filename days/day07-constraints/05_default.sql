-- Day 7 / step 5: a value to use when none is given (then we remove the test row)
ALTER TABLE employees ALTER COLUMN hired_on SET DEFAULT CURRENT_DATE;

INSERT INTO employees (full_name, department_id, job_id)
VALUES ('Test Person', 2, 1)
RETURNING full_name, hired_on;

DELETE FROM employees WHERE full_name = 'Test Person';
