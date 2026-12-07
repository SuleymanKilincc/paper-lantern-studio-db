-- Day 6 / step 3: remove one person, lose a whole fact (then we undo it)
BEGIN;
DELETE FROM employees WHERE full_name = 'Lucas Moreau';

SELECT DISTINCT job_title FROM employees ORDER BY job_title;

ROLLBACK;
