-- Day 26 / step 1: 20 000 players to go with the sessions, "random" but the same for everybody
SELECT setseed(0.26);

CREATE TABLE players (
    player_id integer PRIMARY KEY,
    country   text    NOT NULL,
    joined_on date    NOT NULL
);

INSERT INTO players (player_id, country, joined_on)
SELECT n,
       (ARRAY['TR', 'PL', 'KR', 'SE', 'BR', 'JP'])[1 + floor(random() * 6)::int],
       DATE '2027-08-01' + floor(random() * 60)::int
FROM generate_series(1, 20000) AS n
ORDER BY n;

ANALYZE players;

SELECT country, count(*) AS players FROM players GROUP BY country ORDER BY country;
