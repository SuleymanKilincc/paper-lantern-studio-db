-- Day 10 / step 3: one table, two roles, so employees is joined twice
SELECT b.title,
       b.severity,
       g.title        AS game,
       r.full_name    AS reported_by,
       a.full_name    AS assigned_to
FROM bugs AS b
JOIN games AS g ON g.game_id = b.game_id
JOIN employees AS r ON r.employee_id = b.reported_by
LEFT JOIN employees AS a ON a.employee_id = b.assigned_to
ORDER BY b.bug_id;
