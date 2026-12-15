-- Day 11 / step 4: the sheet knows its key, but not its other dependencies (we undo everything at the end)
BEGIN;

-- Priya works in QA. Someone types her again for another game, wrongly, as an artist.
INSERT INTO timesheet VALUES (7, 'Priya Raman', 'Art', 2, 'Paper Kites', 5);

SELECT count(DISTINCT employee_id)                    AS people,
       count(DISTINCT (employee_id, department_name)) AS person_department_pairs
FROM timesheet;

ROLLBACK;
