-- Day 30 / step 4: rehearse the check on a copy (a copy inside the same server is NOT a backup)
DROP SCHEMA IF EXISTS restored CASCADE;
CREATE SCHEMA restored;

CREATE TABLE restored.employees AS TABLE public.employees;

-- something went wrong on the way: one person did not arrive
DELETE FROM restored.employees WHERE employee_id = 200;

SELECT m.row_count AS expected, (SELECT count(*) FROM restored.employees) AS arrived
FROM move_manifest AS m
WHERE m.table_name = 'employees';
