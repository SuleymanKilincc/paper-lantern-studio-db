-- Day 28 / step 6: three changes, three notes: nobody had to remember
CALL give_raise(7, 10);

UPDATE employees SET salary = salary + 100 WHERE employee_id IN (13, 14);

-- the same value again is not a change, so nothing is written
UPDATE employees SET salary = salary WHERE employee_id = 8;

SELECT a.audit_id, e.full_name, a.old_salary, a.new_salary
FROM salary_audit AS a
JOIN employees AS e ON e.employee_id = a.employee_id
ORDER BY a.audit_id;
