-- Day 3 / step 6: DELETE with a WHERE, and without one (still on the practice copy)
DELETE FROM departments_practice WHERE department_name = 'Marketing';
SELECT count(*) AS rows_left FROM departments_practice;

DELETE FROM departments_practice;
SELECT count(*) AS rows_left FROM departments_practice;
