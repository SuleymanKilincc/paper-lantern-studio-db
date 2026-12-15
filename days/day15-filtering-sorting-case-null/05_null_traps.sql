-- Day 15 / step 5: NULL traps (a missing salary is "unknown", and WHERE keeps only "true")

SELECT count(*) AS people FROM employees;

-- everybody who does not earn 3000? the people with an unknown salary are not in the answer
SELECT count(*) AS paid_something_else FROM employees WHERE salary <> 3000;

-- IS DISTINCT FROM treats NULL as a value that differs from 3000
SELECT count(*) AS really_not_3000 FROM employees WHERE salary IS DISTINCT FROM 3000;

-- how SQL reasons with "unknown": null, false, true, null, null
SELECT (NULL = NULL)           AS equal,
       (NULL AND false)        AS and_false,
       (NULL OR true)          AS or_true,
       NOT (NULL::boolean)     AS not_unknown,
       (3 > NULL)              AS bigger;

-- NOT IN with a NULL in the list: x <> 3000 AND x <> NULL is never true
SELECT count(*) AS not_in_result FROM employees WHERE salary NOT IN (3000, NULL);
