-- Day 2 / step 2: one column for each everyday type (a scratch table we will throw away)
CREATE TABLE type_tour (
    a_whole_number   INTEGER,
    a_short_text     VARCHAR(20),
    any_length_text  TEXT,
    an_exact_number  NUMERIC(10,2),
    a_date           DATE,
    a_moment         TIMESTAMP,
    yes_or_no        BOOLEAN
);

INSERT INTO type_tour VALUES
    (42, 'Art', 'Any length, no limit', 1234.50, '2026-01-15', '2026-01-15 09:30:00', TRUE);

SELECT * FROM type_tour;
