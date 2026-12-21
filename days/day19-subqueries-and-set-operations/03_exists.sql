-- Day 19 / step 3: EXISTS asks "is there at least one matching row?"

-- departments that have at least one employee (Marketing disappears again)
SELECT d.department_name
FROM departments AS d
WHERE EXISTS (
    SELECT 1
    FROM employees AS e
    WHERE e.department_id = d.department_id
)
ORDER BY d.department_name;

-- who is on no project at all? NOT EXISTS does not care about NULLs
SELECT e.full_name
FROM employees AS e
WHERE NOT EXISTS (
    SELECT 1
    FROM assignments AS a
    WHERE a.employee_id = e.employee_id
)
ORDER BY e.full_name;
