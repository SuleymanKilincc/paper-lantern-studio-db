-- Day 14 / step 6 (bonus): the arrow reviewer -> game gets its own table
CREATE TABLE reviewer_games (
    reviewer    VARCHAR(100) PRIMARY KEY,
    game_title  VARCHAR(100) NOT NULL REFERENCES games (title)
);

INSERT INTO reviewer_games (reviewer, game_title)
SELECT DISTINCT reviewer, game_title FROM review_slots;

CREATE TABLE reviews (
    tester_email  VARCHAR(100) NOT NULL REFERENCES testers (email),
    reviewer      VARCHAR(100) NOT NULL REFERENCES reviewer_games (reviewer),
    PRIMARY KEY (tester_email, reviewer)
);

INSERT INTO reviews (tester_email, reviewer)
SELECT tester_email, reviewer FROM review_slots;

-- join back: do we get the nine rows we started with?
SELECT count(*) AS rows_that_match
FROM review_slots AS s
JOIN reviews        AS r ON r.tester_email = s.tester_email AND r.reviewer = s.reviewer
JOIN reviewer_games AS g ON g.reviewer = r.reviewer
WHERE g.game_title = s.game_title;

DROP TABLE review_slots;
