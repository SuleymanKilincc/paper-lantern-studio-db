-- Day 7 / step 3: some values may not repeat
ALTER TABLE departments ADD CONSTRAINT department_name_unique UNIQUE (department_name);

ALTER TABLE employees ADD COLUMN work_email VARCHAR(100) UNIQUE;

UPDATE employees SET work_email = 'kenji@paperlantern.example' WHERE full_name = 'Kenji Watanabe';
UPDATE employees SET work_email = 'priya@paperlantern.example' WHERE full_name = 'Priya Raman';

SELECT full_name, work_email FROM employees ORDER BY employee_id;
