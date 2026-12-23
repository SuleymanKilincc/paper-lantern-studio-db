-- Day 27 / step 3: a role on top of a role, with a grant on three columns only
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'finance_reader') THEN
        CREATE ROLE finance_reader NOLOGIN;
    END IF;
END
$$;

GRANT staff_reader TO finance_reader;
GRANT SELECT (employee_id, full_name, salary) ON employees TO finance_reader;

SET ROLE finance_reader;
SELECT full_name, salary FROM employees WHERE employee_id BETWEEN 4 AND 8 ORDER BY employee_id;
RESET ROLE;
