-- Day 11 / step 2: does X determine Y? Count the X values, then the distinct (X, Y) pairs.
-- Equal numbers: every X appears with exactly one Y.

-- Two dependencies we expect to hold:
SELECT count(DISTINCT employee_id)                          AS people,
       count(DISTINCT (employee_id, department_name))       AS person_department_pairs,
       count(DISTINCT department_name)                      AS departments,
       count(DISTINCT (department_name, floor))             AS department_floor_pairs
FROM timesheet;

-- Two that do not (more pairs than values):
SELECT count(DISTINCT floor)                                AS floors,
       count(DISTINCT (floor, department_name))             AS floor_department_pairs,
       count(DISTINCT game_title)                           AS games,
       count(DISTINCT (game_title, hours_per_week))         AS game_hours_pairs
FROM timesheet;
