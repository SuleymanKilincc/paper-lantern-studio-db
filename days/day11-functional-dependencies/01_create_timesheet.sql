-- Day 11 / step 1: Marek's "one big sheet", built from what the studio already knows
CREATE TABLE timesheet AS
SELECT e.employee_id,
       e.full_name       AS employee_name,
       d.department_name,
       d.floor,
       g.title           AS game_title,
       a.hours_per_week
FROM assignments AS a
JOIN employees   AS e ON e.employee_id   = a.employee_id
JOIN departments AS d ON d.department_id = e.department_id
JOIN games       AS g ON g.game_id       = a.game_id;

SELECT * FROM timesheet ORDER BY game_title, employee_id;
