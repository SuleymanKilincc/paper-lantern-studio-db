-- Day 23 / step 2: an UPDATE does not overwrite a row, it writes a new version of it
-- xmin = the transaction that made this version, ctid = where it sits
SELECT xmin, ctid, department_name, budget FROM departments WHERE department_name = 'Finance';

UPDATE departments SET budget = budget WHERE department_name = 'Finance';

SELECT xmin, ctid, department_name, budget FROM departments WHERE department_name = 'Finance';
