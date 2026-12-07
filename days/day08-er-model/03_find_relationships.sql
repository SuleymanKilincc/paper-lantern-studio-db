-- Day 8 / step 3: which things are connected? Every foreign key is one relationship.
SELECT conrelid::regclass::text   AS from_table,
       confrelid::regclass::text  AS to_table,
       pg_get_constraintdef(oid)  AS rule
FROM pg_constraint
WHERE contype = 'f'
ORDER BY from_table, to_table;
