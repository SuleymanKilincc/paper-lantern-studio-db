-- Day 16 / step 2: INNER JOIN says the same thing, and says it where it belongs
SELECT e.full_name, g.title, a.hours_per_week
FROM employees AS e
INNER JOIN assignments AS a ON a.employee_id = e.employee_id
INNER JOIN games       AS g ON g.game_id     = a.game_id
ORDER BY g.title, a.hours_per_week DESC, e.full_name;

-- when both columns have the same name, USING (...) is a short way to write ON
SELECT g.title, a.employee_id, a.hours_per_week
FROM assignments AS a
JOIN games AS g USING (game_id)
ORDER BY g.title, a.employee_id;
