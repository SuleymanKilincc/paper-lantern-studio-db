-- Day 25 / step 1: the game is live: 100 000 play sessions (millions in a real launch)
CREATE TABLE play_sessions (
    session_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    player_id  integer   NOT NULL,
    game_id    integer   NOT NULL REFERENCES games (game_id),
    started_at timestamp NOT NULL,
    minutes    integer   NOT NULL CHECK (minutes > 0),
    platform   text      NOT NULL,
    crashed    boolean   NOT NULL
);

-- made from arithmetic, not from random(), so everyone gets the same rows
INSERT INTO play_sessions (player_id, game_id, started_at, minutes, platform, crashed)
SELECT 1 + (n * 7919) % 20000,
       CASE WHEN n % 3 = 0 THEN 2 ELSE 1 END,
       TIMESTAMP '2027-09-01' + ((n * 7) % 43200) * INTERVAL '1 minute',
       1 + (n * 31) % 180,
       CASE WHEN (n * 11) % 10 < 5 THEN 'pc'
            WHEN (n * 11) % 10 < 8 THEN 'console'
            ELSE 'mobile' END,
       n % 97 = 0
FROM generate_series(1, 100000) AS n;

ANALYZE play_sessions;

SELECT count(*) AS sessions, count(DISTINCT player_id) AS players FROM play_sessions;
