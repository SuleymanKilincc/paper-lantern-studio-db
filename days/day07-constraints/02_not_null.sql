-- Day 7 / step 2: some values are required
ALTER TABLE departments ALTER COLUMN department_name SET NOT NULL;
ALTER TABLE employees ALTER COLUMN full_name SET NOT NULL;
ALTER TABLE employees ALTER COLUMN hired_on SET NOT NULL;
ALTER TABLE employees ALTER COLUMN department_id SET NOT NULL;
