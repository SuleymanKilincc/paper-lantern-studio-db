BEGIN;
-- Day 22 / step 4: a savepoint is a bookmark inside a transaction
UPDATE departments SET budget = budget - 10000 WHERE department_name = 'Art';
UPDATE departments SET budget = budget + 10000 WHERE department_name = 'QA';
SAVEPOINT first_move;

UPDATE departments SET budget = budget - 50000 WHERE department_name = 'Art';
UPDATE departments SET budget = budget + 50000 WHERE department_name = 'Finance';
ROLLBACK TO SAVEPOINT first_move;
COMMIT;

SELECT department_name, budget FROM departments
WHERE department_name IN ('Art', 'Finance', 'QA')
ORDER BY department_name;
