BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
-- Day 23 / step 4: a report that should see one single moment, and change nothing
SHOW transaction_isolation;
SELECT count(*) AS departments, sum(budget) AS all_budgets FROM departments;
SELECT department_name, budget FROM departments WHERE budget >= 90000 ORDER BY department_name;
COMMIT;
