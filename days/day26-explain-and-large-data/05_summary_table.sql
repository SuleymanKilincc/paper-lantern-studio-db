-- Day 26 / step 5: keep the totals ready: one row per day and game (denormalisation on purpose)
CREATE TABLE daily_play_stats (
    play_date date    NOT NULL,
    game_id   integer NOT NULL REFERENCES games (game_id),
    sessions  integer NOT NULL,
    minutes   integer NOT NULL,
    PRIMARY KEY (play_date, game_id)
);

INSERT INTO daily_play_stats (play_date, game_id, sessions, minutes)
SELECT started_at::date, game_id, count(*), sum(minutes)
FROM play_sessions
GROUP BY started_at::date, game_id;

ANALYZE daily_play_stats;

EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT * FROM daily_play_stats WHERE play_date = '2027-09-10';

SELECT * FROM daily_play_stats WHERE play_date = '2027-09-30' ORDER BY game_id;
