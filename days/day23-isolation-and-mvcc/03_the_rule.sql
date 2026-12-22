-- Day 23 / step 3: the rule both accountants watch: all budgets together stay under 900 000
SELECT sum(budget) AS all_budgets,
       900000 - sum(budget) AS room_left
FROM departments;
