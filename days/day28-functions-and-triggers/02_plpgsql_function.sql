-- Day 28 / step 2: PL/pgSQL adds variables, IF and errors
CREATE FUNCTION salary_band(monthly numeric)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
    IF monthly IS NULL THEN
        RETURN 'not recorded';
    ELSIF monthly < 2500 THEN
        RETURN 'starter';
    ELSIF monthly < 4000 THEN
        RETURN 'middle';
    END IF;
    RETURN 'senior';
END
$$;

SELECT salary_band(salary) AS band, count(*) AS people
FROM employees
GROUP BY salary_band(salary)
ORDER BY band;
