-- Day 27 / step 2: a role that may read the list, and nothing else
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'staff_reader') THEN
        CREATE ROLE staff_reader NOLOGIN;
    END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO staff_reader;
GRANT SELECT ON staff_directory TO staff_reader;

-- become that role for a moment, then come back
SET ROLE staff_reader;
SELECT current_user AS who, count(*) AS people FROM staff_directory;
RESET ROLE;
