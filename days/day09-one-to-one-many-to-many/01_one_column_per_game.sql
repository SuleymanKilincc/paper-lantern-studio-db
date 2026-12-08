-- Day 9 / step 1: Marek's idea, one column per game (then we undo it)
BEGIN;
ALTER TABLE employees ADD COLUMN game1 VARCHAR(50), ADD COLUMN game2 VARCHAR(50);

UPDATE employees SET game1 = 'Moonlit Harbor', game2 = 'Paper Kites' WHERE full_name = 'Hana Kim';
UPDATE employees SET game1 = 'Paper Kites' WHERE full_name = 'Kenji Watanabe';

-- Who works on Paper Kites? Every game column has to be searched.
SELECT full_name, game1, game2
FROM employees
WHERE game1 = 'Paper Kites' OR game2 = 'Paper Kites'
ORDER BY employee_id;

ROLLBACK;
