-- Day 1 / step 5: fill the new column, one department at a time
UPDATE departments SET floor = 1 WHERE department_name = 'Programming';
UPDATE departments SET floor = 1 WHERE department_name = 'Game Design';
UPDATE departments SET floor = 2 WHERE department_name = 'Art';
UPDATE departments SET floor = 2 WHERE department_name = 'Audio';

SELECT * FROM departments;
