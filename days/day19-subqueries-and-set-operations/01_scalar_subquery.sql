-- Day 19 / step 1: a query inside a query can produce one value

-- the studio average on its own (known salaries only)
SELECT round(avg(salary), 2) AS studio_average
FROM employees;

-- who earns more than that average? the inner query runs first and gives one number
SELECT full_name, salary
FROM employees
WHERE salary > (SELECT avg(salary) FROM employees)
ORDER BY salary DESC, full_name;

-- a scalar subquery can also stand in the SELECT list like a single value
SELECT full_name, salary,
       (SELECT round(avg(salary), 2) FROM employees) AS studio_average
FROM employees
WHERE salary IS NOT NULL
ORDER BY salary DESC, full_name;
