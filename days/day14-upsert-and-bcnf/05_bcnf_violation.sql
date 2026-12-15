-- Day 14 / step 5 (bonus): who reviews which tester's session? Every reviewer sticks to one game.
CREATE TABLE review_slots (
    tester_email  VARCHAR(100) NOT NULL REFERENCES testers (email),
    game_title    VARCHAR(100) NOT NULL REFERENCES games (title),
    reviewer      VARCHAR(100) NOT NULL,
    PRIMARY KEY (tester_email, game_title)
);

INSERT INTO review_slots (tester_email, game_title, reviewer) VALUES
    ('aylin.demir@example.org',     'Moonlit Harbor', 'Priya Raman'),
    ('aylin.demir@example.org',     'Paper Kites',    'Tomas Novak'),
    ('diego.fernandez@example.org', 'Moonlit Harbor', 'Priya Raman'),
    ('diego.fernandez@example.org', 'Paper Kites',    'Tomas Novak'),
    ('elif.kaya@example.org',       'Moonlit Harbor', 'Yuki Tanaka'),
    ('elif.kaya@example.org',       'Paper Kites',    'Chloe Martin'),
    ('lars.olsen@example.org',      'Paper Kites',    'Tomas Novak'),
    ('noah.becker@example.org',     'Moonlit Harbor', 'Yuki Tanaka'),
    ('sakura.ito@example.org',      'Paper Kites',    'Chloe Martin');

SELECT count(*)                                   AS rows_in_the_table,
       count(DISTINCT reviewer)                   AS reviewers,
       count(DISTINCT (reviewer, game_title))     AS reviewer_game_pairs,
       count(DISTINCT game_title)                 AS games,
       count(DISTINCT (game_title, reviewer))     AS game_reviewer_pairs,
       count(DISTINCT (tester_email, reviewer))   AS tester_reviewer_pairs
FROM review_slots;
