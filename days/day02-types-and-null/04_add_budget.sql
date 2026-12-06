-- Day 2 / step 4: the first budgets (Audio's is not decided yet)
ALTER TABLE departments ADD COLUMN budget NUMERIC(12,2);

UPDATE departments SET budget = 250000.00 WHERE department_name = 'Programming';
UPDATE departments SET budget = 120000.50 WHERE department_name = 'Game Design';
UPDATE departments SET budget = 180000.00 WHERE department_name = 'Art';

SELECT * FROM departments;
