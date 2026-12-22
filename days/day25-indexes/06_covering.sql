-- Day 25 / step 6: a covering index carries the answer itself
CREATE INDEX play_sessions_player_minutes_idx ON play_sessions (player_id) INCLUDE (minutes);
DROP INDEX play_sessions_player_idx;

EXPLAIN (COSTS OFF)
SELECT sum(minutes) FROM play_sessions WHERE player_id = 4242;

SELECT sum(minutes) AS minutes_played FROM play_sessions WHERE player_id = 4242;
