-- Day 2 / step 5: what NULL does to arithmetic
SELECT department_name,
       budget,
       budget + 1000   AS plus_a_thousand,
       budget IS NULL  AS budget_unknown
FROM departments;
