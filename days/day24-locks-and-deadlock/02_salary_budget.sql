-- Day 24 / step 2: a monthly salary limit for each department: the sum today, rounded up, plus 10 000
CREATE TABLE salary_budget (
    department_id integer PRIMARY KEY REFERENCES departments (department_id),
    monthly_limit numeric(12,2) NOT NULL CONSTRAINT limit_not_negative CHECK (monthly_limit >= 0)
);

INSERT INTO salary_budget (department_id, monthly_limit)
SELECT department_id, ceil(sum(salary) / 1000) * 1000 + 10000
FROM employees
GROUP BY department_id;

SELECT b.department_id, d.department_name,
       sum(e.salary) AS salaries, b.monthly_limit, b.monthly_limit - sum(e.salary) AS room
FROM salary_budget AS b
JOIN departments AS d ON d.department_id = b.department_id
JOIN employees   AS e ON e.department_id = b.department_id
GROUP BY b.department_id, d.department_name
ORDER BY b.department_id;
