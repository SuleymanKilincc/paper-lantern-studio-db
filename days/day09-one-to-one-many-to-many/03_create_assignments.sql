-- Day 9 / step 3: the table in the middle, one row for each "this person works on this game"
CREATE TABLE assignments (
    game_id         INTEGER NOT NULL REFERENCES games (game_id),
    employee_id     INTEGER NOT NULL REFERENCES employees (employee_id),
    hours_per_week  INTEGER NOT NULL
        CONSTRAINT hours_realistic CHECK (hours_per_week BETWEEN 1 AND 40),
    PRIMARY KEY (game_id, employee_id)
);
