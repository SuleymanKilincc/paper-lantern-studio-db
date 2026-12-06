-- Day 2 / step 6: asking about NULL, the wrong way and the right way
SELECT department_name FROM departments WHERE budget = NULL;
SELECT department_name FROM departments WHERE budget IS NULL;
