BEGIN;
-- Day 24 / step 5: touching two rows? lock them first, always in the same order
SELECT department_id, monthly_limit
FROM salary_budget
WHERE department_id IN (2, 6)
ORDER BY department_id
FOR UPDATE;

UPDATE salary_budget SET monthly_limit = monthly_limit - 1000 WHERE department_id = 2;
UPDATE salary_budget SET monthly_limit = monthly_limit + 1000 WHERE department_id = 6;
COMMIT;

SELECT department_id, monthly_limit FROM salary_budget WHERE department_id IN (2, 6) ORDER BY department_id;
