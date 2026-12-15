-- Day 12 / step 3: one row per tester and game, cleaned on the way in
CREATE TABLE playtests (
    email       VARCHAR(100) NOT NULL,
    tester_name VARCHAR(100) NOT NULL,
    country     VARCHAR(50)  NOT NULL,
    currency    CHAR(3)      NOT NULL,
    game_title  VARCHAR(100) NOT NULL REFERENCES games (title),
    PRIMARY KEY (email, game_title)
);

INSERT INTO playtests (email, tester_name, country, currency, game_title)
SELECT DISTINCT lower(trim(s.email)),
       trim(s.tester_name),
       trim(s.country),
       upper(trim(s.currency)),
       trim(piece)
FROM tester_sheet AS s, unnest(string_to_array(s.games, ',')) AS piece;

SELECT * FROM playtests ORDER BY email, game_title;
