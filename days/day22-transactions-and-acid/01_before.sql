-- Day 22 / step 1: the budgets before anything moves
SELECT department_name, budget FROM departments ORDER BY department_name;

SELECT sum(budget) AS all_budgets FROM departments;
