BEGIN;
-- Day 22 / step 2: move 10 000 from Programming to Marketing, as one unit
UPDATE departments SET budget = budget - 10000 WHERE department_name = 'Programming';
UPDATE departments SET budget = budget + 10000 WHERE department_name = 'Marketing';
COMMIT;

SELECT department_name, budget FROM departments
WHERE department_name IN ('Marketing', 'Programming')
ORDER BY department_name;

SELECT sum(budget) AS all_budgets FROM departments;
