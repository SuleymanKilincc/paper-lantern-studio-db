-- Day 25 / step 3: an index on the column we search by
CREATE INDEX play_sessions_player_idx ON play_sessions (player_id);
ANALYZE play_sessions;

EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions WHERE player_id = 4242;

SELECT session_id, game_id, started_at, minutes, platform
FROM play_sessions
WHERE player_id = 4242
ORDER BY started_at;
