BEGIN;
-- Day 24 / step 4: when you must read first and decide, lock the row while you think
SELECT monthly_limit FROM salary_budget WHERE department_id = 2 FOR UPDATE;

UPDATE salary_budget SET monthly_limit = monthly_limit + 2000 WHERE department_id = 2;
COMMIT;

SELECT department_id, monthly_limit FROM salary_budget WHERE department_id = 2;
