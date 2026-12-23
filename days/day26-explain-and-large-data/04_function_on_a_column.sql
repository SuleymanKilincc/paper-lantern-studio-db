-- Day 26 / step 4: an index on the time, and two ways of asking for one day
CREATE INDEX play_sessions_started_idx ON play_sessions (started_at);
ANALYZE play_sessions;

-- a function around the column: the index cannot help
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM play_sessions
WHERE started_at::date = '2027-09-10';

-- the column left alone, the day written as a range
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM play_sessions
WHERE started_at >= '2027-09-10' AND started_at < '2027-09-11';
