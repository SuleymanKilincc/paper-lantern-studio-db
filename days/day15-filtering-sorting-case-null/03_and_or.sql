-- Day 15 / step 3: AND is stronger than OR (people in QA or Programming who earn at least 3000)

-- without parentheses: department 6, OR (department 2 AND salary >= 3000)
SELECT full_name, department_id, salary FROM employees
WHERE department_id = 6 OR department_id = 2 AND salary >= 3000
ORDER BY department_id, full_name;

-- with parentheses: what we meant
SELECT full_name, department_id, salary FROM employees
WHERE (department_id = 6 OR department_id = 2) AND salary >= 3000
ORDER BY department_id, full_name;
