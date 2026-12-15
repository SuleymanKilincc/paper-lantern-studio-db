-- Day 11 / step 3: a key is a set of columns that determines every other column
SELECT count(*)                                              AS rows_in_the_sheet,
       count(DISTINCT employee_id)                           AS by_person_alone,
       count(DISTINCT game_title)                            AS by_game_alone,
       count(DISTINCT (employee_id, game_title))             AS by_person_and_game
FROM timesheet;

ALTER TABLE timesheet ADD PRIMARY KEY (employee_id, game_title);
