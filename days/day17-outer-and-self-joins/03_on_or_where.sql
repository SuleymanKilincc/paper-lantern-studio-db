-- Day 17 / step 3: in an outer join, ON and WHERE are not the same

-- condition in ON: every person stays; only Paper Kites rows can attach (15 people)
SELECT e.full_name, a.hours_per_week AS kites_hours
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id AND a.game_id = 2
ORDER BY e.full_name;

-- same condition in WHERE: it runs after the join and throws the NULL rows away (4 people)
SELECT e.full_name, a.hours_per_week AS kites_hours
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id
WHERE a.game_id = 2
ORDER BY e.full_name;
