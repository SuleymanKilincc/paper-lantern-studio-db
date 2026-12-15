-- Day 15 / step 7: CASE WHEN, "label everyone junior or senior"

-- Marek's version: senior from 3500, everybody else is junior
SELECT full_name, salary,
       CASE WHEN salary >= 3500 THEN 'senior' ELSE 'junior' END AS marek_label
FROM employees
ORDER BY salary DESC NULLS LAST, full_name;

-- our version: ask about the unknown first (CASE tries the branches from top to bottom)
SELECT full_name, salary,
       CASE WHEN salary IS NULL  THEN 'not decided'
            WHEN salary >= 3500  THEN 'senior'
            ELSE 'junior'
       END AS grade
FROM employees
ORDER BY salary DESC NULLS LAST, full_name;
