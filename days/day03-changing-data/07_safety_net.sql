-- Day 3 / step 7: a safety net: try the change, look at it, then undo it
BEGIN;
UPDATE departments SET floor = 1;
SELECT department_name, floor FROM departments;
ROLLBACK;

SELECT department_name, floor FROM departments;
