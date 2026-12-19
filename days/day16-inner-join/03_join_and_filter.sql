-- Day 16 / step 3: four tables, then WHERE and ORDER BY as on Day 15 (everyone on at least 30 hours a week)
SELECT e.full_name, d.department_name, g.title, a.hours_per_week
FROM employees   AS e
JOIN assignments AS a ON a.employee_id   = e.employee_id
JOIN games       AS g ON g.game_id       = a.game_id
JOIN departments AS d ON d.department_id = e.department_id
WHERE a.hours_per_week >= 30
ORDER BY a.hours_per_week DESC, e.full_name;
