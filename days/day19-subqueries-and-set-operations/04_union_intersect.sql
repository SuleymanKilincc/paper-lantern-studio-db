-- Day 19 / step 4: UNION, UNION ALL and INTERSECT combine two result sets

-- people on Moonlit Harbor OR Paper Kites: UNION removes duplicates (7 people)
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Moonlit Harbor'
UNION
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Paper Kites'
ORDER BY full_name;

-- UNION ALL keeps both copies: 9 rows, because Hana and Marek work on both games
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Moonlit Harbor'
UNION ALL
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Paper Kites'
ORDER BY full_name;

-- INTERSECT keeps only people in BOTH lists: Hana Kim and Marek Nowak
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Moonlit Harbor'
INTERSECT
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Paper Kites'
ORDER BY full_name;
