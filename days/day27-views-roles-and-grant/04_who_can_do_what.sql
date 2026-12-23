-- Day 27 / step 4: ask the database who can read what
SELECT r.role_name,
       has_table_privilege(r.role_name, 'staff_directory', 'SELECT')   AS directory,
       has_column_privilege(r.role_name, 'employees', 'salary', 'SELECT') AS salary,
       has_table_privilege(r.role_name, 'staff_directory', 'UPDATE')   AS can_change_list
FROM (VALUES ('staff_reader'), ('finance_reader')) AS r(role_name)
ORDER BY r.role_name;
