-- Day 30 / step 5: which rows are missing? repair them, then check again
SELECT employee_id, full_name FROM public.employees
EXCEPT
SELECT employee_id, full_name FROM restored.employees
ORDER BY employee_id;

INSERT INTO restored.employees
SELECT * FROM public.employees
EXCEPT
SELECT * FROM restored.employees;

SELECT count(*) AS still_different
FROM (SELECT * FROM public.employees EXCEPT SELECT * FROM restored.employees) AS d;
