-- Day 17 / step 2: LEFT JOIN keeps every row of the left table, with or without a partner

-- everybody, with their game if they have one (NULL where there is none)
SELECT e.full_name, g.title, a.hours_per_week
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id
LEFT JOIN games       AS g ON g.game_id     = a.game_id
ORDER BY e.full_name, g.title;

-- "who works on no game?": keep the rows where the partner is missing
SELECT e.full_name
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id
WHERE a.employee_id IS NULL
ORDER BY e.full_name;
