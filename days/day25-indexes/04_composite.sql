-- Day 25 / step 4: an index on two columns: sorted by game first, then by time
CREATE INDEX play_sessions_game_time_idx ON play_sessions (game_id, started_at);
ANALYZE play_sessions;

-- both columns: the index leads straight to the slice
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions
WHERE game_id = 2
  AND started_at >= '2027-09-10' AND started_at < '2027-09-11';

-- the first column alone is half of the table or more: reading everything is cheaper
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions WHERE game_id = 1;

-- the second column alone: the answer depends on the PostgreSQL version (see the notes below)
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions
WHERE started_at >= '2027-09-10' AND started_at < '2027-09-11';
