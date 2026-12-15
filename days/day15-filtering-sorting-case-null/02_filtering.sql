-- Day 15 / step 2: WHERE keeps only the rows for which the condition is true

-- a date is compared like a number (write it as DATE 'YYYY-MM-DD')
SELECT full_name, hired_on FROM employees WHERE hired_on >= DATE '2027-01-01' ORDER BY hired_on, full_name;

-- BETWEEN includes both ends
SELECT full_name, salary FROM employees WHERE salary BETWEEN 2800 AND 3300 ORDER BY salary;

-- IN is a short way to write several ORs (2 = Programming, 6 = QA)
SELECT full_name, department_id FROM employees WHERE department_id IN (2, 6) ORDER BY department_id, full_name;

-- LIKE matches a pattern: % is any number of characters, _ is exactly one; ILIKE ignores capitals
SELECT full_name FROM employees WHERE full_name LIKE 'M%' ORDER BY full_name;
SELECT full_name FROM employees WHERE full_name ILIKE '%ma%' ORDER BY full_name;
