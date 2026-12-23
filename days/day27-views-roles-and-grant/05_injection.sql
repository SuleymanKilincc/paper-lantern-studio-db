-- Day 27 / step 5: a program that glues user input into SQL text
SELECT 'SELECT full_name FROM staff_directory WHERE full_name = ''' || typed || '''' AS the_program_sends
FROM (VALUES (1, 'Hana Kim'), (2, $$x' OR '1'='1$$)) AS box(n, typed)
ORDER BY n;

-- this is what the second text means to the database
SELECT count(*) AS names_returned
FROM staff_directory
WHERE full_name = 'x' OR '1' = '1';
