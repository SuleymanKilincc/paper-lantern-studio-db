-- Day 20 / step 3: the same pattern upwards: start at one person and follow manager_id to the top
WITH RECURSIVE chain AS (
    -- anchor: the person we start from
    SELECT employee_id, full_name, manager_id, 0 AS steps_up
    FROM employees
    WHERE full_name = 'Tomas Novak'

    UNION ALL

    -- recursive member: the manager of the person we reached in the previous step
    SELECT m.employee_id, m.full_name, m.manager_id, c.steps_up + 1
    FROM employees AS m
    JOIN chain AS c ON m.employee_id = c.manager_id
)
SELECT steps_up, full_name
FROM chain
ORDER BY steps_up;
