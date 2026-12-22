BEGIN;
-- Day 22 / step 3: inside a transaction you can look at a change before you keep it
UPDATE departments SET budget = 0;
SELECT sum(budget) AS inside_the_transaction FROM departments;
ROLLBACK;

SELECT sum(budget) AS after_rollback FROM departments;
