-- Day 30 / step 3: before the move, note what "complete" looks like
CREATE TABLE move_manifest AS
SELECT 'employees' AS table_name, count(*) AS row_count, sum(salary) AS total FROM employees
UNION ALL
SELECT 'departments', count(*), sum(budget) FROM departments
UNION ALL
SELECT 'players', count(*), NULL FROM players
UNION ALL
SELECT 'play_sessions', count(*), sum(minutes) FROM play_sessions
UNION ALL
SELECT 'player_saves', count(*), NULL FROM player_saves;

SELECT * FROM move_manifest ORDER BY table_name;
