-- Day 26 / step 6: a copy goes stale; refresh the day that changed
INSERT INTO play_sessions (player_id, game_id, started_at, minutes, platform, crashed)
VALUES (4242, 1, TIMESTAMP '2027-09-30 22:15', 40, 'pc', false);

SELECT 'sessions' AS source, sum(minutes) AS minutes
FROM play_sessions WHERE game_id = 1 AND started_at >= '2027-09-30'
UNION ALL
SELECT 'summary', minutes FROM daily_play_stats WHERE game_id = 1 AND play_date = '2027-09-30'
ORDER BY source;

INSERT INTO daily_play_stats (play_date, game_id, sessions, minutes)
SELECT started_at::date, game_id, count(*), sum(minutes)
FROM play_sessions
WHERE started_at >= '2027-09-30' AND started_at < '2027-10-01'
GROUP BY started_at::date, game_id
ON CONFLICT (play_date, game_id)
DO UPDATE SET sessions = excluded.sessions, minutes = excluded.minutes;

SELECT * FROM daily_play_stats WHERE play_date = '2027-09-30' ORDER BY game_id;
