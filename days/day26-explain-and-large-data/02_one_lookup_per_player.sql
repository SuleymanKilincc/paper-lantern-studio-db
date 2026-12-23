-- Day 26 / step 2: minutes per country, the way the dashboard does it: one lookup per player
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT p.country,
       sum((SELECT sum(s.minutes) FROM play_sessions AS s WHERE s.player_id = p.player_id)) AS minutes
FROM players AS p
GROUP BY p.country
ORDER BY p.country;
