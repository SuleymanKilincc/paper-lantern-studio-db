-- Day 28 / step 1: give a calculation a name
CREATE FUNCTION yearly_salary(monthly numeric)
RETURNS numeric
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT monthly * 12
$$;

SELECT full_name, salary, yearly_salary(salary) AS per_year
FROM employees
WHERE employee_id BETWEEN 1 AND 6
ORDER BY employee_id;
