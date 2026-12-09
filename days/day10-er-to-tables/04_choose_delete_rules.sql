-- Day 10 / step 4: for each pointer, decide what happens when the row it points at is deleted
ALTER TABLE bugs
    DROP CONSTRAINT bugs_game_id_fkey,
    ADD CONSTRAINT bugs_game_id_fkey
        FOREIGN KEY (game_id) REFERENCES games (game_id) ON DELETE CASCADE,
    DROP CONSTRAINT bugs_assigned_to_fkey,
    ADD CONSTRAINT bugs_assigned_to_fkey
        FOREIGN KEY (assigned_to) REFERENCES employees (employee_id) ON DELETE SET NULL;

ALTER TABLE assignments
    DROP CONSTRAINT assignments_game_id_fkey,
    ADD CONSTRAINT assignments_game_id_fkey
        FOREIGN KEY (game_id) REFERENCES games (game_id) ON DELETE CASCADE;

SELECT conrelid::regclass::text AS child, pg_get_constraintdef(oid) AS rule
FROM pg_constraint
WHERE contype = 'f' AND conrelid IN ('bugs'::regclass, 'assignments'::regclass)
ORDER BY child, rule;
