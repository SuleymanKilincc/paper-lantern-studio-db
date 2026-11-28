-- Day 1 / step 4: the schema grows a new column
ALTER TABLE departments ADD COLUMN floor INTEGER;

SELECT * FROM departments;
