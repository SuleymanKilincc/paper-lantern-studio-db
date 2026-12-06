-- Day 4 / step 2: "change the second one"... but which one is the second?
UPDATE departments SET budget = 200000.00 WHERE department_name = 'Art';

SELECT * FROM departments WHERE department_name = 'Art';
