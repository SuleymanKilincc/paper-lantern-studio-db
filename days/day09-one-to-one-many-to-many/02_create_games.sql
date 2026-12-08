-- Day 9 / step 2: a game is a thing of its own, so it gets its own table
CREATE TABLE games (
    game_id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title            VARCHAR(100) NOT NULL UNIQUE,
    planned_release  DATE
);

INSERT INTO games (title, planned_release) VALUES
    ('Moonlit Harbor', '2027-09-01'),
    ('Paper Kites', NULL);

SELECT * FROM games ORDER BY game_id;
