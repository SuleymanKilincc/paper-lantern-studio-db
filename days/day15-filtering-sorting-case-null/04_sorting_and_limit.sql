-- Day 15 / step 4: ORDER BY, NULLS LAST, LIMIT and OFFSET

-- "the top earners", written the obvious way
SELECT full_name, salary FROM employees ORDER BY salary DESC LIMIT 3;

-- in PostgreSQL NULL counts as the biggest value, so in a DESC order it comes first
SELECT full_name, salary FROM employees ORDER BY salary DESC NULLS LAST LIMIT 3;

-- the two newest hires, ties broken by name; then the next two (page 2)
SELECT full_name, hired_on FROM employees ORDER BY hired_on DESC, full_name LIMIT 2;
SELECT full_name, hired_on FROM employees ORDER BY hired_on DESC, full_name LIMIT 2 OFFSET 2;
