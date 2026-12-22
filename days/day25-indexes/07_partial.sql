-- Day 25 / step 7: a partial index holds only the rows you search for: the crashes, about 1 %
CREATE INDEX play_sessions_crash_idx ON play_sessions (started_at) WHERE crashed;
ANALYZE play_sessions;

EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions
WHERE crashed AND started_at >= '2027-09-20'
ORDER BY started_at;

SELECT count(*) AS crashes_after_the_20th FROM play_sessions
WHERE crashed AND started_at >= '2027-09-20';
