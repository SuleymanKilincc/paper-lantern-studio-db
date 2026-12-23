-- Day 26 / step 3: the same answer with one join
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT p.country, sum(s.minutes) AS minutes
FROM players AS p
JOIN play_sessions AS s ON s.player_id = p.player_id
GROUP BY p.country
ORDER BY p.country;

SELECT p.country, sum(s.minutes) AS minutes
FROM players AS p
JOIN play_sessions AS s ON s.player_id = p.player_id
GROUP BY p.country
ORDER BY p.country;
