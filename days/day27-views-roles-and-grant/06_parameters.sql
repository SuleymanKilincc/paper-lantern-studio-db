-- Day 27 / step 6: a parameter is sent apart from the SQL, so it stays a value
PREPARE find_staff(text) AS
SELECT full_name, department_name FROM staff_directory WHERE full_name = $1;

EXECUTE find_staff('Hana Kim');

EXECUTE find_staff($$x' OR '1'='1$$);

DEALLOCATE find_staff;
