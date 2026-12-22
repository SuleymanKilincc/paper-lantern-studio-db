-- Day 24 / step 3: let the database do the arithmetic: read and write in one statement
UPDATE salary_budget SET monthly_limit = monthly_limit + 5000 WHERE department_id = 6;  -- QA, Ingrid
UPDATE salary_budget SET monthly_limit = monthly_limit + 3000 WHERE department_id = 6;  -- QA, Omar

SELECT department_id, monthly_limit FROM salary_budget WHERE department_id = 6;
