-- Day 9 / step 5: read the relationship from both sides
-- Who works on Moonlit Harbor?
SELECT e.full_name, a.hours_per_week
FROM assignments AS a
JOIN employees AS e ON e.employee_id = a.employee_id
JOIN games AS g ON g.game_id = a.game_id
WHERE g.title = 'Moonlit Harbor'
ORDER BY a.hours_per_week DESC, e.full_name;

-- Which games does Hana work on?
SELECT g.title, a.hours_per_week
FROM assignments AS a
JOIN games AS g ON g.game_id = a.game_id
JOIN employees AS e ON e.employee_id = a.employee_id
WHERE e.full_name = 'Hana Kim'
ORDER BY g.title;
